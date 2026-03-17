import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from 'firebase/auth';
import { authService, UserProfile } from '../services/authService';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  allUsers: UserProfile[];
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export const useAuth = () => {
  const navigate = useNavigate();
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    profile: null,
    loading: true,
    allUsers: []
  });

  const loadUserProfile = async (user: User) => {
    try {
      console.log('loadUserProfile - Kullanıcı:', user);
      const profile = await authService.getUserProfile(user.uid);
      console.log('loadUserProfile - Alınan profil:', profile);
      setState(prev => ({ ...prev, profile }));
      return profile;
    } catch (error) {
      console.error('Profil yüklenirken hata oluştu:', error);
      return null;
    }
  };

  const loadAllUsers = async () => {
    try {
      const users = await authService.getAllUsers();
      setState(prev => ({ ...prev, allUsers: users }));
    } catch (error) {
      console.error('Tüm kullanıcılar yüklenirken hata oluştu:', error);
    }
  };

  useEffect(() => {
    // Firebase auth state değişikliklerini dinle
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setState(prev => ({
        ...prev,
        isAuthenticated: !!user,
        user,
        loading: false
      }));

      if (user) {
        loadUserProfile(user);
        loadAllUsers();
      } else {
        setState(prev => ({ ...prev, profile: null, allUsers: [] }));
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const user = await authService.login({ email, password });
      await loadUserProfile(user);
      await loadAllUsers();
      navigate('/');
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Giriş başarısız'
      };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setState(prev => ({
        ...prev,
        isAuthenticated: false,
        user: null,
        profile: null,
        allUsers: []
      }));
      navigate('/login');
    } catch (error) {
      console.error('Çıkış yapılırken hata oluştu:', error);
    }
  };

  const register = async (userData: RegisterData) => {
    try {
      console.log('useAuth - Register başlıyor:', userData);
      const user = await authService.register(userData);
      console.log('useAuth - Register başarılı, user:', user);
      
      const userProfile = await loadUserProfile(user);
      console.log('useAuth - Profil yüklendi:', userProfile);
      
      await loadAllUsers();
      navigate('/');
      return { success: true };
    } catch (error: any) {
      console.error('useAuth - Register hatası:', error);
      return {
        success: false,
        error: error.message || 'Kayıt başarısız'
      };
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    try {
      if (!state.user) throw new Error('Kullanıcı girişi yapılmamış');
      
      await authService.updateUserProfile(state.user.uid, data);
      const updatedProfile = await authService.getUserProfile(state.user.uid);
      setState(prev => ({ ...prev, profile: updatedProfile }));
      await loadAllUsers();
      
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.message || 'Profil güncellenemedi'
      };
    }
  };

  return {
    ...state,
    login,
    logout,
    register,
    updateProfile,
    loadAllUsers
  };
};
