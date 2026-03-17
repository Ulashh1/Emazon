from app import db
from app.models import Order, OrderItem, Product
from datetime import datetime

class OrderService:
    @staticmethod
    def create_order(user_id, items_data):
        new_order = Order(
            user_id=user_id,
            status='pending',
            created_at=datetime.utcnow()
        )
        
        db.session.add(new_order)
        
        total_amount = 0
        for item in items_data:
            product = Product.query.get_or_404(item['product_id'])
            if product.stock < item['quantity']:
                db.session.rollback()
                return None, f'Insufficient stock for product {product.name}'
                
            order_item = OrderItem(
                order=new_order,
                product_id=product.id,
                quantity=item['quantity'],
                price=product.price
            )
            
            product.stock -= item['quantity']
            total_amount += product.price * item['quantity']
            db.session.add(order_item)
        
        db.session.commit()
        return new_order, total_amount

    @staticmethod
    def get_user_orders(user_id):
        return Order.query.filter_by(user_id=user_id).all()

    @staticmethod
    def update_order_status(order_id, status):
        order = Order.query.get_or_404(order_id)
        order.status = status
        db.session.commit()
        return order
