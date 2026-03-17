import { 
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  DocumentData
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Product } from '../types/product';

// CartItem tipi, Product'ı genişletiyor ve quantity ekliyor
interface CartItem extends Product {
  quantity: number;
}

/**
 * CartService sınıfı - Sepet yönetimi için OOP yaklaşımı
 */
class CartService {
  /**
   * Kullanıcının sepetini getirir
   * @returns Sepet öğeleri listesi
   */
  async getCart(): Promise<CartItem[]> {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Kullanıcı girişi yapılmamış');

      const cartRef = collection(db, `users/${user.uid}/cart`);
      const snapshot = await getDocs(cartRef);
      
      const cartItems: CartItem[] = [];
      for (const doc of snapshot.docs) {
        const productRef = doc.data().productRef;
        const productSnap = await getDoc(productRef);
        
        if (productSnap.exists()) {
          const productData = productSnap.data() as DocumentData;
          cartItems.push({
            _id: doc.id,
            name: productData.name || '',
            description: productData.description || '',
            price: productData.price || 0,
            category: productData.category || '',
            image: productData.image || '',
            rating: productData.rating || 0,
            reviewCount: productData.reviewCount || 0,
            stock: productData.stock || 0,
            brand: productData.brand || '',
            originalPrice: productData.originalPrice || 0,
            createdAt: productData.createdAt?.toDate() || new Date(),
            updatedAt: productData.updatedAt?.toDate() || new Date(),
            quantity: doc.data().quantity || 1
          } as CartItem);
        }
      }
      
      return cartItems;
    } catch (error) {
      console.error('Sepet yüklenirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Sepete ürün ekler
   * @param productId Ürün ID'si
   * @param quantity Miktar
   */
  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Kullanıcı girişi yapılmamış');

      const productRef = doc(db, 'products', productId);
      const cartRef = collection(db, `users/${user.uid}/cart`);
      
      // Ürün zaten sepette var mı kontrol et
      const q = query(cartRef, where('productRef', '==', productRef));
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        // Ürün zaten sepette, miktarı güncelle
        const cartItem = snapshot.docs[0];
        const currentQuantity = cartItem.data().quantity;
        await updateDoc(cartItem.ref, {
          quantity: currentQuantity + quantity
        });
      } else {
        // Yeni ürün ekle
        await addDoc(cartRef, {
          productRef,
          quantity
        });
      }
    } catch (error) {
      console.error('Ürün sepete eklenirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Sepetteki ürün miktarını günceller
   * @param cartItemId Sepet öğesi ID'si
   * @param quantity Yeni miktar
   */
  async updateQuantity(cartItemId: string, quantity: number): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Kullanıcı girişi yapılmamış');

      if (quantity <= 0) {
        await this.removeFromCart(cartItemId);
        return;
      }

      const cartItemRef = doc(db, `users/${user.uid}/cart`, cartItemId);
      await updateDoc(cartItemRef, { quantity });
    } catch (error) {
      console.error('Ürün miktarı güncellenirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Sepetten ürün kaldırır
   * @param cartItemId Sepet öğesi ID'si
   */
  async removeFromCart(cartItemId: string): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Kullanıcı girişi yapılmamış');

      const cartItemRef = doc(db, `users/${user.uid}/cart`, cartItemId);
      await deleteDoc(cartItemRef);
    } catch (error) {
      console.error('Ürün sepetten silinirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Sepeti temizler
   */
  async clearCart(): Promise<void> {
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('Kullanıcı girişi yapılmamış');

      const cartRef = collection(db, `users/${user.uid}/cart`);
      const snapshot = await getDocs(cartRef);
      
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
    } catch (error) {
      console.error('Sepet temizlenirken hata oluştu:', error);
      throw error;
    }
  }
}

// Singleton örneği oluştur ve dışa aktar
export const cartService = new CartService();
export type { CartItem };
