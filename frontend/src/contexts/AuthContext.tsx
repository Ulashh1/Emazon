import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { authService, UserProfile } from '../services/authService';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<{ success: boolean; error?: string }>;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged(async (user) => {
      setUser(user);
      setIsAuthenticated(!!user);
      
      if (user) {
        try {
          const userProfile = await authService.getUserProfile(user.uid);
          setProfile(userProfile);
        } catch (error) {
          console.error('Profil yüklenirken hata oluştu:', error);
        }
      } else {
        setProfile(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const user = await authService.login({ email, password });
      const userProfile = await authService.getUserProfile(user.uid);
      setProfile(userProfile);
      return { success: true };
    } catch (error: any) {
      console.error('Giriş hatası:', error);
      return { success: false, error: error.message || 'Giriş yapılırken bir hata oluştu' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterData) => {
    try {
      setLoading(true);
      const user = await authService.register(data);
      const userProfile = await authService.getUserProfile(user.uid);
      setProfile(userProfile);
      return { success: true };
    } catch (error: any) {
      console.error('Kayıt hatası:', error);
      return { success: false, error: error.message || 'Kayıt olurken bir hata oluştu' };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
      setProfile(null);
    } catch (error) {
      console.error('Çıkış yapılırken hata oluştu:', error);
    }
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    try {
      if (!user) throw new Error('Kullanıcı girişi yapılmamış');
      
      await authService.updateUserProfile(user.uid, data);
      const updatedProfile = await authService.getUserProfile(user.uid);
      setProfile(updatedProfile);
      
      console.log('Profil güncellendi:', updatedProfile);
      
      return { success: true };
    } catch (error: any) {
      console.error('Profil güncellenirken hata:', error);
      return {
        success: false,
        error: error.message || 'Profil güncellenemedi'
      };
    }
  };

  const value = {
    user,
    profile,
    isAuthenticated,
    loading,
    login,
    register,
    logout,
    updateProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
