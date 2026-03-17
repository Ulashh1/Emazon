from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.models import User

def admin_required():
    def wrapper(fn):
        @wraps(fn)
        def decorator(*args, **kwargs):
            verify_jwt_in_request()
            user_id = get_jwt_identity()
            user = User.query.get(user_id)
            
            if not user or not user.is_admin:
                return jsonify({"msg": "Admins only!"}), 403
            return fn(*args, **kwargs)
        return decorator
    return wrapper

def format_price(amount):
    """Format price with 2 decimal places"""
    return "{:.2f}".format(amount)

def validate_order_items(items):
    """Validate order items data"""
    if not items or not isinstance(items, list):
        return False, "Items must be a non-empty list"
        
    for item in items:
        if not isinstance(item, dict):
            return False, "Each item must be an object"
        if 'product_id' not in item or 'quantity' not in item:
            return False, "Each item must have product_id and quantity"
        if not isinstance(item['quantity'], int) or item['quantity'] <= 0:
            return False, "Quantity must be a positive integer"
            
    return True, None
