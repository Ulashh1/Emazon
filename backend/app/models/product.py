from datetime import datetime
from app import mongo
from bson import ObjectId

class Product:
    collection = mongo.db.products

    @staticmethod
    def create(name, description, price, stock, image_url=None):
        product = {
            "name": name,
            "description": description,
            "price": price,
            "stock": stock,
            "image_url": image_url,
            "created_at": datetime.utcnow()
        }
        return Product.collection.insert_one(product)

    @staticmethod
    def find_all():
        return Product.collection.find()

    @staticmethod
    def find_by_id(product_id):
        return Product.collection.find_one({"_id": ObjectId(product_id)})

    @staticmethod
    def update_stock(product_id, quantity):
        return Product.collection.update_one(
            {"_id": ObjectId(product_id)},
            {"$inc": {"stock": -quantity}}
        )
