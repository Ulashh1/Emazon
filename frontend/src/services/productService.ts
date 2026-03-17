import { 
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  limit,
  orderBy,
  where,
  DocumentData
} from 'firebase/firestore';
import axios from 'axios';
import { db } from '../config/firebase';

// Fake Store API URL
const FAKESTORE_API = 'https://fakestoreapi.com';

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  rating: number;
  reviewCount: number;
  stock: number;
  brand?: string;
  originalPrice?: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * ProductService sınıfı - Ürün yönetimi için OOP yaklaşımı
 */
class ProductService {
  private useFakeStoreAPI = true;

  /**
   * Fake Store API'dan gelen ürünleri dönüştürür
   * @param product Fake Store API ürün verisi
   * @returns Dönüştürülmüş ürün nesnesi
   */
  private transformFakeStoreProduct(product: any): Product {
    return {
      _id: product.id.toString(),
      name: product.title,
      description: product.description,
      price: product.price,
      category: product.category,
      image: product.image,
      rating: product.rating?.rate || 0,
      reviewCount: product.rating?.count || 0,
      stock: Math.floor(Math.random() * 50) + 1, // Rastgele stok
      brand: product.category,
      originalPrice: product.price * 1.2, // Örnek indirimli fiyat
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Firebase dökümanını ürün nesnesine dönüştürür
   * @param doc Firebase dökümanı
   * @returns Dönüştürülmüş ürün nesnesi
   */
  private transformFirebaseProduct(doc: DocumentData): Product {
    const data = doc.data();
    return {
      _id: doc.id,
      name: data.name,
      description: data.description,
      price: data.price,
      category: data.category,
      image: data.image,
      rating: data.rating || 0,
      reviewCount: data.reviewCount || 0,
      stock: data.stock || 0,
      brand: data.brand,
      originalPrice: data.originalPrice,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate()
    };
  }

  /**
   * Tüm ürünleri getirir
   * @returns Ürün listesi
   */
  async getProducts(): Promise<Product[]> {
    try {
      if (this.useFakeStoreAPI) {
        const response = await axios.get(`${FAKESTORE_API}/products`);
        return response.data.map(this.transformFakeStoreProduct);
      } else {
        const productsRef = collection(db, 'products');
        const q = query(productsRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(this.transformFirebaseProduct);
      }
    } catch (error: any) {
      console.error('Ürünleri getirirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Öne çıkan ürünleri getirir
   * @returns Öne çıkan ürün listesi
   */
  async getFeaturedProducts(): Promise<Product[]> {
    try {
      if (this.useFakeStoreAPI) {
        const response = await axios.get(`${FAKESTORE_API}/products?limit=4`);
        return response.data.map(this.transformFakeStoreProduct);
      } else {
        const productsRef = collection(db, 'products');
        const q = query(
          productsRef,
          where('stock', '>', 0),
          orderBy('stock', 'desc'),
          orderBy('rating', 'desc'),
          limit(4)
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(this.transformFirebaseProduct);
      }
    } catch (error: any) {
      console.error('Öne çıkan ürünleri getirirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * ID'ye göre ürün getirir
   * @param id Ürün ID'si
   * @returns Ürün nesnesi
   */
  async getProductById(id: string): Promise<Product> {
    try {
      if (this.useFakeStoreAPI) {
        const response = await axios.get(`${FAKESTORE_API}/products/${id}`);
        return this.transformFakeStoreProduct(response.data);
      } else {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
          throw new Error('Ürün bulunamadı');
        }

        return this.transformFirebaseProduct(docSnap);
      }
    } catch (error: any) {
      console.error('Ürün detaylarını getirirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Kategoriye göre ürünleri getirir
   * @param category Kategori adı
   * @returns Ürün listesi
   */
  async getProductsByCategory(category: string): Promise<Product[]> {
    try {
      if (this.useFakeStoreAPI) {
        const response = await axios.get(`${FAKESTORE_API}/products/category/${category}`);
        return response.data.map(this.transformFakeStoreProduct);
      } else {
        const productsRef = collection(db, 'products');
        const q = query(
          productsRef,
          where('category', '==', category),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        return snapshot.docs.map(this.transformFirebaseProduct);
      }
    } catch (error: any) {
      console.error('Kategori ürünlerini getirirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Tüm kategorileri getirir
   * @returns Kategori listesi
   */
  async getCategories(): Promise<string[]> {
    try {
      if (this.useFakeStoreAPI) {
        const response = await axios.get(`${FAKESTORE_API}/products/categories`);
        return response.data;
      } else {
        const productsRef = collection(db, 'products');
        const snapshot = await getDocs(productsRef);
        const categories = new Set<string>();
        
        snapshot.docs.forEach(doc => {
          const product = doc.data();
          if (product.category) {
            categories.add(product.category);
          }
        });

        return Array.from(categories).sort();
      }
    } catch (error: any) {
      console.error('Kategorileri getirirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Yeni ürün oluşturur
   * @param productData Ürün verileri
   * @returns Oluşturulan ürün nesnesi
   */
  async createProduct(productData: Omit<Product, '_id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    try {
      const productsRef = collection(db, 'products');
      const now = new Date();
      
      const docRef = await addDoc(productsRef, {
        ...productData,
        rating: productData.rating || 0,
        reviewCount: productData.reviewCount || 0,
        stock: productData.stock || 0,
        createdAt: now,
        updatedAt: now
      });

      const docSnap = await getDoc(docRef);
      return this.transformFirebaseProduct(docSnap);
    } catch (error) {
      console.error('Ürün oluşturulurken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Ürünü günceller
   * @param id Ürün ID'si
   * @param productData Güncellenecek veriler
   */
  async updateProduct(id: string, productData: Partial<Product>): Promise<void> {
    try {
      const docRef = doc(db, 'products', id);
      await updateDoc(docRef, {
        ...productData,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Ürün güncellenirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Ürünü siler
   * @param id Ürün ID'si
   */
  async deleteProduct(id: string): Promise<void> {
    try {
      const docRef = doc(db, 'products', id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Ürün silinirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Fake Store API kullanımını ayarlar
   * @param use Kullanılacak mı?
   */
  setUseFakeStoreAPI(use: boolean): void {
    this.useFakeStoreAPI = use;
  }
}

// Singleton örneği oluştur ve dışa aktar
export const productService = new ProductService();
