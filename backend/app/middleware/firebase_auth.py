"""
Firebase Authentication Middleware for Flask

Replaces Flask-JWT-Extended with Firebase Admin SDK token verification.
Provides decorators for route protection and role-based access control.
"""

from functools import wraps
from flask import request, jsonify, g
import firebase_admin.auth as firebase_auth_sdk
from firebase_admin import firestore
import logging

logger = logging.getLogger(__name__)


def _get_firestore():
    """Get the Firestore client."""
    return firestore.client()


def firebase_token_required(f):
    """
    Decorator that verifies the Firebase ID token from the Authorization header.

    Usage:
        @app.route('/api/me')
        @firebase_token_required
        def get_me():
            uid = g.user['uid']
            ...

    Sets g.user with keys: uid, email, email_verified, name (if available).
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization', '')

        if not auth_header.startswith('Bearer '):
            return jsonify({
                "success": False,
                "error": "Missing or invalid Authorization header. Expected: Bearer <token>"
            }), 401

        id_token = auth_header.split('Bearer ')[1].strip()

        if not id_token:
            return jsonify({
                "success": False,
                "error": "Empty token provided"
            }), 401

        try:
            decoded_token = firebase_auth_sdk.verify_id_token(id_token)
            g.user = {
                'uid': decoded_token['uid'],
                'email': decoded_token.get('email', ''),
                'email_verified': decoded_token.get('email_verified', False),
                'name': decoded_token.get('name', ''),
            }
            logger.debug(f"Authenticated user: {g.user['uid']} ({g.user['email']})")
        except firebase_auth_sdk.ExpiredIdTokenError:
            logger.warning("Expired Firebase ID token")
            return jsonify({
                "success": False,
                "error": "Token has expired. Please re-authenticate."
            }), 401
        except firebase_auth_sdk.RevokedIdTokenError:
            logger.warning("Revoked Firebase ID token")
            return jsonify({
                "success": False,
                "error": "Token has been revoked. Please re-authenticate."
            }), 401
        except firebase_auth_sdk.InvalidIdTokenError as e:
            logger.warning(f"Invalid Firebase ID token: {str(e)}")
            return jsonify({
                "success": False,
                "error": "Invalid token"
            }), 401
        except Exception as e:
            logger.error(f"Token verification failed: {str(e)}")
            return jsonify({
                "success": False,
                "error": "Authentication failed"
            }), 401

        return f(*args, **kwargs)
    return decorated


def role_required(*allowed_roles):
    """
    Decorator that checks the user's role from Firestore.
    Must be used AFTER @firebase_token_required.

    Usage:
        @app.route('/api/admin/users')
        @firebase_token_required
        @role_required('admin')
        def list_users():
            ...

        @app.route('/api/products', methods=['POST'])
        @firebase_token_required
        @role_required('admin', 'seller')
        def create_product():
            ...

    Reads role from Firestore document: users/{uid}.role
    Sets g.user_role with the user's role string.
    """
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            uid = g.user['uid']

            try:
                db = _get_firestore()
                user_ref = db.collection('users').document(uid)
                user_doc = user_ref.get()

                if not user_doc.exists:
                    logger.warning(f"User document not found for uid: {uid}")
                    return jsonify({
                        "success": False,
                        "error": "User profile not found"
                    }), 404

                user_data = user_doc.to_dict()
                user_role = user_data.get('role', 'user')
                g.user_role = user_role

                if user_role not in allowed_roles:
                    logger.warning(
                        f"Access denied for user {uid} with role '{user_role}'. "
                        f"Required: {allowed_roles}"
                    )
                    return jsonify({
                        "success": False,
                        "error": "Permission denied. Insufficient role."
                    }), 403

            except Exception as e:
                logger.error(f"Role check failed for user {uid}: {str(e)}")
                return jsonify({
                    "success": False,
                    "error": "Authorization check failed"
                }), 500

            return f(*args, **kwargs)
        return decorated
    return decorator


def admin_required(f):
    """
    Shorthand decorator for admin-only routes.
    Must be used AFTER @firebase_token_required.
    """
    return role_required('admin')(f)
