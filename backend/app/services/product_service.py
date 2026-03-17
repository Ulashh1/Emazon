from app import db
from app.models import Product

class ProductService:
    @staticmethod
    def get_all_products():
        return Product.query.all()

    @staticmethod
    def get_product_by_id(product_id):
        return Product.query.get_or_404(product_id)

    @staticmethod
    def create_product(data):
        new_product = Product(
            name=data['name'],
            description=data.get('description', ''),
            price=data['price'],
            stock=data['stock'],
            image_url=data.get('image_url')
        )
        
        db.session.add(new_product)
        db.session.commit()
        
        return new_product

    @staticmethod
    def update_product(product_id, data):
        product = Product.query.get_or_404(product_id)
        
        for key, value in data.items():
            setattr(product, key, value)
            
        db.session.commit()
        return product
