from datetime import datetime
from app import mongo
from bson import ObjectId

class Order:
    collection = mongo.db.orders

    @staticmethod
    def create(user_id, items):
        order = {
            "user_id": ObjectId(user_id),
            "items": items,
            "status": "pending",
            "created_at": datetime.utcnow()
        }
        return Order.collection.insert_one(order)

    @staticmethod
    def find_by_user(user_id):
        return Order.collection.find({"user_id": ObjectId(user_id)})

    @staticmethod
    def find_by_id(order_id):
        return Order.collection.find_one({"_id": ObjectId(order_id)})

    @staticmethod
    def update_status(order_id, status):
        return Order.collection.update_one(
            {"_id": ObjectId(order_id)},
            {"$set": {"status": status}}
        )
