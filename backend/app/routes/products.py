from flask import Blueprint, request, jsonify, g
from firebase_admin import firestore
from app.middleware import firebase_token_required, role_required
from datetime import datetime
import uuid
import logging

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

products_bp = Blueprint('products', __name__)


def get_firestore():
    return firestore.client()


@products_bp.route('/products', methods=['GET'])
def get_products():
    """Public endpoint — returns all products."""
    try:
        db = get_firestore()
        products_ref = db.collection('products')
        products_docs = products_ref.get()

        products = []
        for doc in products_docs:
            product = doc.to_dict()
            product['_id'] = doc.id
            products.append(product)

        return jsonify({
            "success": True,
            "data": products,
            "meta": {"count": len(products)}
        }), 200
    except Exception as e:
        logger.error(f"Error getting products: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@products_bp.route('/products/<id>', methods=['GET'])
def get_product(id):
    """Public endpoint — returns a single product by ID."""
    try:
        db = get_firestore()
        product_ref = db.collection('products').document(id)
        product_doc = product_ref.get()

        if not product_doc.exists:
            return jsonify({"success": False, "error": "Product not found"}), 404

        product = product_doc.to_dict()
        product['_id'] = id

        return jsonify({"success": True, "data": product}), 200
    except Exception as e:
        logger.error(f"Error getting product: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@products_bp.route('/products', methods=['POST'])
@firebase_token_required
@role_required('admin', 'seller')
def create_product():
    """Admin/Seller only — creates a new product."""
    try:
        data = request.get_json()

        # Validate required fields
        required_fields = ['name', 'price']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    "success": False,
                    "error": f"Missing required field: {field}"
                }), 400

        db = get_firestore()

        # Prepare product data
        now = datetime.utcnow()
        product = {
            "name": data['name'],
            "description": data.get('description', ''),
            "price": float(data['price']),
            "stock": int(data.get('stock', 0)),
            "category": data.get('category', ''),
            "image": data.get('image', ''),
            "brand": data.get('brand', ''),
            "rating": float(data.get('rating', 0)),
            "reviewCount": int(data.get('reviewCount', 0)),
            "originalPrice": float(data.get('originalPrice', data['price'])),
            "createdBy": g.user['uid'],
            "createdAt": now,
            "updatedAt": now,
        }

        # Save product
        product_id = str(uuid.uuid4())
        product_ref = db.collection('products').document(product_id)
        product_ref.set(product)

        product['_id'] = product_id

        return jsonify({"success": True, "data": product}), 201
    except Exception as e:
        logger.error(f"Error creating product: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@products_bp.route('/products/<id>', methods=['PUT'])
@firebase_token_required
@role_required('admin', 'seller')
def update_product(id):
    """Admin/Seller only — updates a product."""
    try:
        data = request.get_json()
        db = get_firestore()

        # Check product exists
        product_ref = db.collection('products').document(id)
        product_doc = product_ref.get()

        if not product_doc.exists:
            return jsonify({"success": False, "error": "Product not found"}), 404

        # Prepare updates
        updates = {}
        allowed_fields = [
            'name', 'description', 'price', 'stock', 'category',
            'image', 'brand', 'rating', 'reviewCount', 'originalPrice'
        ]

        for field in allowed_fields:
            if field in data:
                updates[field] = data[field]

        updates['updatedAt'] = datetime.utcnow()

        # Update product
        product_ref.update(updates)

        # Return updated product
        updated_doc = product_ref.get()
        updated_product = updated_doc.to_dict()
        updated_product['_id'] = id

        return jsonify({"success": True, "data": updated_product}), 200
    except Exception as e:
        logger.error(f"Error updating product: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500


@products_bp.route('/products/<id>', methods=['DELETE'])
@firebase_token_required
@role_required('admin')
def delete_product(id):
    """Admin only — deletes a product."""
    try:
        db = get_firestore()

        product_ref = db.collection('products').document(id)
        product_doc = product_ref.get()

        if not product_doc.exists:
            return jsonify({"success": False, "error": "Product not found"}), 404

        product_ref.delete()

        return jsonify({
            "success": True,
            "data": {"message": "Product deleted successfully"}
        }), 200
    except Exception as e:
        logger.error(f"Error deleting product: {str(e)}")
        return jsonify({"success": False, "error": str(e)}), 500
