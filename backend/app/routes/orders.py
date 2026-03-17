from flask import Blueprint, request, jsonify, g
from firebase_admin import firestore
from app.middleware import firebase_token_required, role_required
from datetime import datetime
import uuid
import logging

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

orders_bp = Blueprint('orders', __name__)


def get_firestore():
    return firestore.client()


@orders_bp.route('/orders', methods=['POST'])
@firebase_token_required
def create_order():
    """Authenticated users — creates a new order. user_id is set to the authenticated user's uid."""
    try:
        uid = g.user['uid']
        data = request.get_json()

        if not data or 'items' not in data or not data['items']:
            return jsonify({"success": False, "error": "No items provided"}), 400

        db = get_firestore()
        total_amount = 0
        order_items = []

        # Validate products and check stock
        for item in data['items']:
            if 'product_id' not in item or 'quantity' not in item:
                return jsonify({"success": False, "error": "Invalid item format"}), 400

            product_id = item['product_id']
            quantity = int(item['quantity'])

            if quantity <= 0:
                return jsonify({"success": False, "error": "Quantity must be greater than 0"}), 400

            # Get product from Firestore
            product_ref = db.collection('products').document(product_id)
            product_doc = product_ref.get()

            if not product_doc.exists:
                return jsonify({
                    "success": False,
                    "error": f"Product {product_id} not found"
                }), 404

            product = product_doc.to_dict()

            # Stock check
            if product.get('stock', 0) < quantity:
                return jsonify({
                    "success": False,
                    "error": f"Insufficient stock for product {product.get('name')}"
                }), 400

            # Calculate pricing
            item_price = float(product.get('price', 0))
            item_total = item_price * quantity
            total_amount += item_total

            order_items.append({
                "product_id": product_id,
                "name": product.get('name', ''),
                "price": item_price,
                "quantity": quantity,
                "total": item_total,
                "image": product.get('image', ''),
            })

            # Update stock
            new_stock = product.get('stock', 0) - quantity
            product_ref.update({"stock": new_stock})

        # Create order — user_id is always the authenticated Firebase uid
        now = datetime.utcnow()
        order_id = str(uuid.uuid4())

        order = {
            "user_id": uid,
            "items": order_items,
            "total_amount": total_amount,
            "status": "pending",
            "created_at": now,
            "updated_at": now,
        }

        order_ref = db.collection('orders').document(order_id)
        order_ref.set(order)

        result = {"_id": order_id, **order}

        return jsonify({"success": True, "data": result}), 201

    except Exception as e:
        logger.error(f"Error creating order: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@orders_bp.route('/orders', methods=['GET'])
@firebase_token_required
def get_user_orders():
    """Returns orders for the authenticated user."""
    try:
        uid = g.user['uid']

        db = get_firestore()
        orders_ref = db.collection('orders')
        query = orders_ref.where(
            "user_id", "==", uid
        ).order_by("created_at", direction=firestore.Query.DESCENDING)

        orders_docs = query.get()

        orders = []
        for doc in orders_docs:
            order = doc.to_dict()
            order['_id'] = doc.id

            # Format dates
            if 'created_at' in order and order['created_at']:
                order['created_at'] = order['created_at'].isoformat()
            if 'updated_at' in order and order['updated_at']:
                order['updated_at'] = order['updated_at'].isoformat()

            orders.append(order)

        return jsonify({
            "success": True,
            "data": orders,
            "meta": {"count": len(orders)}
        }), 200

    except Exception as e:
        logger.error(f"Error getting orders: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@orders_bp.route('/orders/<id>', methods=['GET'])
@firebase_token_required
def get_order(id):
    """Returns a single order — owner or admin only."""
    try:
        uid = g.user['uid']

        db = get_firestore()
        order_ref = db.collection('orders').document(id)
        order_doc = order_ref.get()

        if not order_doc.exists:
            return jsonify({"success": False, "error": "Order not found"}), 404

        order = order_doc.to_dict()

        # Authorization: owner or admin
        if order.get('user_id') != uid:
            user_ref = db.collection('users').document(uid)
            user_doc = user_ref.get()

            if not user_doc.exists or user_doc.to_dict().get('role') != 'admin':
                return jsonify({"success": False, "error": "Permission denied"}), 403

        order['_id'] = id

        # Format dates
        if 'created_at' in order and order['created_at']:
            order['created_at'] = order['created_at'].isoformat()
        if 'updated_at' in order and order['updated_at']:
            order['updated_at'] = order['updated_at'].isoformat()

        return jsonify({"success": True, "data": order}), 200

    except Exception as e:
        logger.error(f"Error getting order: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@orders_bp.route('/orders/<id>/status', methods=['PUT'])
@firebase_token_required
@role_required('admin')
def update_order_status(id):
    """Admin only — updates order status."""
    try:
        data = request.get_json()

        if not data or 'status' not in data:
            return jsonify({"success": False, "error": "Status is required"}), 400

        new_status = data['status']
        valid_statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

        if new_status not in valid_statuses:
            return jsonify({
                "success": False,
                "error": f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
            }), 400

        db = get_firestore()

        order_ref = db.collection('orders').document(id)
        order_doc = order_ref.get()

        if not order_doc.exists:
            return jsonify({"success": False, "error": "Order not found"}), 404

        order_ref.update({
            "status": new_status,
            "updated_at": datetime.utcnow(),
        })

        return jsonify({
            "success": True,
            "data": {"message": "Order status updated successfully"}
        }), 200

    except Exception as e:
        logger.error(f"Error updating order status: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500
