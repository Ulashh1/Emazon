from app import db
from app.models import User
from werkzeug.security import generate_password_hash, check_password_hash
from flask_jwt_extended import create_access_token

class AuthService:
    @staticmethod
    def register(username, email, password):
        if User.query.filter_by(email=email).first():
            return None, "Email already exists"
            
        hashed_password = generate_password_hash(password)
        new_user = User(
            username=username,
            email=email,
            password=hashed_password
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        return new_user, None

    @staticmethod
    def login(email, password):
        user = User.query.filter_by(email=email).first()
        
        if user and check_password_hash(user.password, password):
            access_token = create_access_token(identity=user.id)
            return access_token, None
            
        return None, "Invalid credentials"
