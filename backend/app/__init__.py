from flask import Flask, jsonify
from flask_cors import CORS
import os


def create_app(config_name='default'):
    app = Flask(__name__)
    CORS(app)

    # Configuration
    from .config import config
    app.config.from_object(config[config_name])

    # Blueprints
    from .routes.auth import auth_bp
    from .routes.products import products_bp
    from .routes.orders import orders_bp

    app.register_blueprint(auth_bp, url_prefix='/api/auth')
    app.register_blueprint(products_bp, url_prefix='/api')
    app.register_blueprint(orders_bp, url_prefix='/api')

    # Test route
    @app.route('/')
    def home():
        return jsonify({"success": True, "data": {"message": "Welcome to Emozon API"}})

    return app
