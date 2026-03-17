from flask import Blueprint, request, jsonify, g
from firebase_admin import firestore
from app.middleware import firebase_token_required
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

auth_bp = Blueprint('auth', __name__)


def get_firestore():
    try:
        return firestore.client()
    except Exception as e:
        logger.error(f"Error getting Firestore client: {str(e)}")
        raise e


@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Registration is now handled entirely by Firebase Authentication on the frontend.
    This endpoint is deprecated.
    """
    return jsonify({
        "success": False,
        "error": "This endpoint is deprecated. Registration is handled via Firebase Authentication on the client side."
    }), 410


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login is now handled entirely by Firebase Authentication on the frontend.
    This endpoint is deprecated.
    """
    return jsonify({
        "success": False,
        "error": "This endpoint is deprecated. Login is handled via Firebase Authentication on the client side."
    }), 410


@auth_bp.route('/me', methods=['GET'])
@firebase_token_required
def get_user():
    """
    Returns the current user's profile from Firestore.
    If the user document doesn't exist yet (first login), it creates one
    using data from the Firebase Auth token.
    """
    try:
        uid = g.user['uid']
        email = g.user.get('email', '')
        name = g.user.get('name', '')

        firestore_db = get_firestore()
        user_ref = firestore_db.collection('users').document(uid)
        user_doc = user_ref.get()

        if not user_doc.exists:
            # First login — auto-create user profile from Firebase Auth data
            logger.info(f"Creating user profile for first-time user: {uid}")

            # Try to split the display name into first/last
            name_parts = name.strip().split(' ', 1) if name else ['', '']
            first_name = name_parts[0] if name_parts else ''
            last_name = name_parts[1] if len(name_parts) > 1 else ''

            now = datetime.utcnow()
            user_data = {
                'firstName': first_name,
                'lastName': last_name,
                'email': email,
                'role': 'user',
                'createdAt': now,
                'updatedAt': now,
            }
            user_ref.set(user_data)

            return jsonify({
                "success": True,
                "data": {
                    "user": {
                        "id": uid,
                        "firstName": first_name,
                        "lastName": last_name,
                        "email": email,
                        "role": "user",
                        "createdAt": now.isoformat(),
                    }
                }
            }), 201

        # Existing user — return profile
        user_data = user_doc.to_dict()

        return jsonify({
            "success": True,
            "data": {
                "user": {
                    "id": uid,
                    "firstName": user_data.get('firstName', ''),
                    "lastName": user_data.get('lastName', ''),
                    "email": user_data.get('email', ''),
                    "role": user_data.get('role', 'user'),
                    "createdAt": user_data.get('createdAt').isoformat() if user_data.get('createdAt') else None,
                }
            }
        }), 200

    except Exception as e:
        logger.error(f"Error in get_user: {str(e)}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@auth_bp.route('/delete-all-users', methods=['DELETE'])
def delete_all_users():
    """Disabled for security."""
    return jsonify({
        "success": False,
        "error": "This operation is not supported"
    }), 403
