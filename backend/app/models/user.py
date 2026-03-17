from datetime import datetime
from app import mongo

class User:
    collection = mongo.db.users

    @staticmethod
    def create(username, email, password):
        user = {
            "username": username,
            "email": email,
            "password": password,
            "created_at": datetime.utcnow()
        }
        return User.collection.insert_one(user)

    @staticmethod
    def find_by_email(email):
        return User.collection.find_one({"email": email})

    @staticmethod
    def find_by_id(user_id):
        return User.collection.find_one({"_id": user_id})
