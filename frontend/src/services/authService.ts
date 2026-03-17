import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
  onAuthStateChanged as firebaseAuthStateChanged,
  deleteUser
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  getDocs,
  deleteDoc,
  query,
  where
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';

/**
 * Basit bir UUID oluşturucu
 * @returns UUID string
 */
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface Address {
  id: string;
  title: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault?: boolean;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  role: 'user' | 'admin';
  createdAt: Date;
  updatedAt: Date;
  addresses?: Address[];
}

/**
 * AuthService sınıfı - Kullanıcı kimlik doğrulama ve yönetimi için OOP yaklaşımı
 */
class AuthService {
  /**
   * Yeni bir kullanıcı kaydeder
   * @param data Kayıt verileri
   * @returns Firebase kullanıcı nesnesi
   */
  async register(data: RegisterData): Promise<User> {
    try {
      console.log('AuthService.register - Başlıyor:', data);
      // Firebase Authentication ile kullanıcı oluştur
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );
      
      console.log('AuthService.register - Kullanıcı oluşturuldu:', userCredential.user);
      
      // İsim ve soyismi ayır
      const nameParts = data.name.trim().split(' ');
      const firstName = nameParts[0] || '';
      // Soyisim için geri kalan tüm parçaları birleştir
      const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';
      
      console.log('AuthService.register - İsim ayrıştırma:', { firstName, lastName });
      
      // Firestore'a kullanıcı profilini kaydet
      const userProfile: UserProfile = {
        firstName: firstName,
        lastName: lastName,
        email: data.email,
        role: 'user',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      console.log('AuthService.register - Kaydedilecek profil:', userProfile);
      await setDoc(doc(db, 'users', userCredential.user.uid), userProfile);
      console.log('AuthService.register - Profil kaydedildi');
      
      return userCredential.user;
    } catch (error: any) {
      console.error('Kayıt olurken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Kullanıcı girişi yapar
   * @param data Giriş verileri
   * @returns Firebase kullanıcı nesnesi
   */
  async login(data: LoginData): Promise<User> {
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );
      return userCredential.user;
    } catch (error: any) {
      console.error('Giriş yaparken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Kullanıcı çıkışı yapar
   */
  async logout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      console.error('Çıkış yaparken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Mevcut oturum açmış kullanıcıyı döndürür
   * @returns Kullanıcı nesnesi veya null
   */
  getCurrentUser(): User | null {
    return auth.currentUser;
  }

  /**
   * Kimlik doğrulama durumu değişikliklerini dinler
   * @param callback Durum değiştiğinde çağrılacak fonksiyon
   */
  onAuthStateChanged(callback: (user: User | null) => void) {
    return firebaseAuthStateChanged(auth, callback);
  }

  /**
   * Kullanıcı profilini getirir
   * @param userId Kullanıcı ID'si
   * @returns Kullanıcı profili veya null
   */
  async getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
      console.log('AuthService.getUserProfile - Başlıyor, userId:', userId);
      const userDoc = await getDoc(doc(db, 'users', userId));
      console.log('AuthService.getUserProfile - Firestore dökümanı:', userDoc.exists() ? 'Var' : 'Yok');
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as UserProfile;
        console.log('AuthService.getUserProfile - Alınan veri:', userData);
        return userData;
      }
      console.log('AuthService.getUserProfile - Kullanıcı bulunamadı');
      return null;
    } catch (error) {
      console.error('Kullanıcı profili alınırken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Kullanıcı profilini günceller
   * @param userId Kullanıcı ID'si
   * @param data Güncellenecek veriler
   */
  async updateUserProfile(userId: string, data: Partial<UserProfile>): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...data,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Kullanıcı profili güncellenirken hata oluştu:', error);
      throw error;
    }
  }
  
  /**
   * Tüm kullanıcıları getirir
   * @returns Kullanıcı profilleri listesi
   */
  async getAllUsers(): Promise<UserProfile[]> {
    try {
      const usersCollection = collection(db, 'users');
      const usersSnapshot = await getDocs(usersCollection);
      const usersList = usersSnapshot.docs.map(doc => doc.data() as UserProfile);
      return usersList;
    } catch (error) {
      console.error('Kullanıcılar alınırken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * E-posta adresine göre kullanıcı ID'sini bulur
   * @param email Kullanıcı e-posta adresi
   * @returns Kullanıcı ID'si veya null
   */
  async getUserIdByEmail(email: string): Promise<string | null> {
    try {
      const usersCollection = collection(db, 'users');
      const q = query(usersCollection, where('email', '==', email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        return querySnapshot.docs[0].id;
      }
      return null;
    } catch (error) {
      console.error('Kullanıcı ID bulunamadı:', error);
      throw error;
    }
  }

  /**
   * Kullanıcı profilini siler
   * @param email Kullanıcı e-posta adresi
   */
  async deleteUserProfile(email: string): Promise<void> {
    try {
      const userId = await this.getUserIdByEmail(email);
      if (!userId) {
        throw new Error('Kullanıcı bulunamadı');
      }
      const userRef = doc(db, 'users', userId);
      await deleteDoc(userRef);
    } catch (error) {
      console.error('Kullanıcı silinirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Kullanıcı rolünü günceller
   * @param email Kullanıcı e-posta adresi
   * @param newRole Yeni rol
   */
  async updateUserRole(email: string, newRole: 'user' | 'admin'): Promise<void> {
    try {
      const userId = await this.getUserIdByEmail(email);
      if (!userId) {
        throw new Error('Kullanıcı bulunamadı');
      }
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        role: newRole,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Kullanıcı rolü güncellenirken hata oluştu:', error);
      throw error;
    }
  }

  /**
   * Kullanıcıya yeni adres ekler
   * @param userId Kullanıcı ID'si
   * @param address Eklenecek adres
   * @returns Eklenen adresin ID'si
   */
  async addAddress(userId: string, address: Omit<Address, 'id'>): Promise<string> {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        throw new Error('Kullanıcı bulunamadı');
      }
      
      const userData = userDoc.data() as UserProfile;
      const addresses = userData.addresses || [];
      
      // Yeni adres ID'si oluştur
      const addressId = generateUUID();
      
      // Eğer ilk adresse veya isDefault true ise, bu adresi varsayılan yap
      const isDefault = address.isDefault || addresses.length === 0;
      
      // Eğer bu adres varsayılan olarak işaretlendiyse, diğer adreslerin varsayılan durumunu kaldır
      if (isDefault) {
        addresses.forEach(addr => {
          addr.isDefault = false;
        });
      }
      
      // Yeni adresi ekle
      const newAddress: Address = {
        ...address,
        id: addressId,
        isDefault
      };
      
      addresses.push(newAddress);
      
      // Kullanıcı profilini güncelle
      await updateDoc(userRef, {
        addresses,
        updatedAt: new Date()
      });
      
      return addressId;
    } catch (error) {
      console.error('Adres eklenirken hata oluştu:', error);
      throw error;
    }
  }
  
  /**
   * Kullanıcı adresini günceller
   * @param userId Kullanıcı ID'si
   * @param addressId Adres ID'si
   * @param updatedAddress Güncellenecek adres verileri
   */
  async updateAddress(userId: string, addressId: string, updatedAddress: Partial<Address>): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        throw new Error('Kullanıcı bulunamadı');
      }
      
      const userData = userDoc.data() as UserProfile;
      const addresses = userData.addresses || [];
      
      // Adresi bul
      const addressIndex = addresses.findIndex(addr => addr.id === addressId);
      if (addressIndex === -1) {
        throw new Error('Adres bulunamadı');
      }
      
      // Eğer adres varsayılan olarak değiştiriliyorsa, diğer adreslerin varsayılan durumunu kaldır
      if (updatedAddress.isDefault) {
        addresses.forEach(addr => {
          addr.isDefault = false;
        });
      }
      
      // Adresi güncelle
      addresses[addressIndex] = {
        ...addresses[addressIndex],
        ...updatedAddress
      };
      
      // Kullanıcı profilini güncelle
      await updateDoc(userRef, {
        addresses,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Adres güncellenirken hata oluştu:', error);
      throw error;
    }
  }
  
  /**
   * Kullanıcı adresini siler
   * @param userId Kullanıcı ID'si
   * @param addressId Adres ID'si
   */
  async deleteAddress(userId: string, addressId: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        throw new Error('Kullanıcı bulunamadı');
      }
      
      const userData = userDoc.data() as UserProfile;
      let addresses = userData.addresses || [];
      
      // Silinecek adresi bul
      const addressToDelete = addresses.find(addr => addr.id === addressId);
      if (!addressToDelete) {
        throw new Error('Adres bulunamadı');
      }
      
      // Adresleri filtrele
      addresses = addresses.filter(addr => addr.id !== addressId);
      
      // Eğer silinen adres varsayılan adres ise ve başka adresler varsa, ilk adresi varsayılan yap
      if (addressToDelete.isDefault && addresses.length > 0) {
        addresses[0].isDefault = true;
      }
      
      // Kullanıcı profilini güncelle
      await updateDoc(userRef, {
        addresses,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Adres silinirken hata oluştu:', error);
      throw error;
    }
  }
  
  /**
   * Kullanıcının varsayılan adresini ayarlar
   * @param userId Kullanıcı ID'si
   * @param addressId Adres ID'si
   */
  async setDefaultAddress(userId: string, addressId: string): Promise<void> {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);
      
      if (!userDoc.exists()) {
        throw new Error('Kullanıcı bulunamadı');
      }
      
      const userData = userDoc.data() as UserProfile;
      const addresses = userData.addresses || [];
      
      // Tüm adreslerin varsayılan durumunu kaldır ve belirtilen adresi varsayılan yap
      addresses.forEach(addr => {
        addr.isDefault = addr.id === addressId;
      });
      
      // Kullanıcı profilini güncelle
      await updateDoc(userRef, {
        addresses,
        updatedAt: new Date()
      });
    } catch (error) {
      console.error('Varsayılan adres ayarlanırken hata oluştu:', error);
      throw error;
    }
  }
  
  /**
   * Kullanıcının varsayılan adresini getirir
   * @param userId Kullanıcı ID'si
   * @returns Varsayılan adres veya null
   */
  async getDefaultAddress(userId: string): Promise<Address | null> {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      
      if (userDoc.exists()) {
        const userData = userDoc.data() as UserProfile;
        const addresses = userData.addresses || [];
        
        // Varsayılan adresi bul
        const defaultAddress = addresses.find(addr => addr.isDefault);
        
        // Varsayılan adres yoksa ve adresler varsa, ilk adresi döndür
        if (!defaultAddress && addresses.length > 0) {
          return addresses[0];
        }
        
        return defaultAddress || null;
      }
      
      return null;
    } catch (error) {
      console.error('Varsayılan adres alınırken hata oluştu:', error);
      throw error;
    }
  }
}

// Singleton örneği oluştur ve dışa aktar
export const authService = new AuthService(); 