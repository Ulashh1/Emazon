from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from firebase_admin import init_firebase
import os
import logging
import traceback

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configure CORS
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:5174", "http://localhost:5000", "http://127.0.0.1:5000", "http://127.0.0.1:5174"],
        "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"],
        "supports_credentials": True
    }
})

# Initialize Firebase Admin SDK (used for token verification + Firestore)
db = init_firebase()

# Global error handler
@app.errorhandler(Exception)
def handle_error(error):
    logger.error(f"An error occurred: {str(error)}")
    logger.error(traceback.format_exc())
    return jsonify({
        "success": False,
        "error": str(error)
    }), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        "success": False,
        "error": "Endpoint not found"
    }), 404

@app.errorhandler(405)
def method_not_allowed(error):
    return jsonify({
        "success": False,
        "error": "Method not allowed"
    }), 405

# Root route
@app.route('/')
def home():
    return jsonify({
        "success": True,
        "data": {"message": "Emozon API is running"},
    })

# Import and register routes
try:
    from app.routes.auth import auth_bp
    from app.routes.products import products_bp
    from app.routes.orders import orders_bp

    # Register blueprints with /api prefix
    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(products_bp, url_prefix='/api')
    app.register_blueprint(orders_bp, url_prefix='/api')
    logger.info("All blueprints registered successfully")
except Exception as e:
    logger.error(f"Error registering blueprints: {str(e)}")
    raise e

# Log all requests
@app.before_request
def log_request():
    logger.debug(f"Request: {request.method} {request.url}")
    if request.data:
        try:
            logger.debug(f"Request data: {request.get_json()}")
        except Exception:
            pass

# Log all responses
@app.after_request
def log_response(response):
    logger.debug(f"Response: {response.status}")
    return response

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(host='127.0.0.1', port=port, debug=True)
