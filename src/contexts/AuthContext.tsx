import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from 'firebase/auth';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import type { AppUser } from '../types/auth';
import { authService, usersService } from '../services/authService';

interface AuthContextType {
  // حالة المصادقة
  firebaseUser: User | null;
  currentUser: AppUser | null;
  loading: boolean;
  error: string | null;
  
  // دوال المصادقة
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
  
  // التحقق من الصلاحيات
  hasPermission: (permission: string) => boolean;
  isAdmin: () => boolean;
  isEmployee: () => boolean;
  isDriver: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // مراقبة حالة المصادقة
  useEffect(() => {
    const unsubscribe = authService.onAuthChange(async (user) => {
      setFirebaseUser(user);
      
      if (user) {
        try {
          // جلب بيانات المستخدم من Firestore
          let appUser = await usersService.getByEmail(user.email!);
          
          if (!appUser) {
            // المستخدم موجود في Auth لكن ليس في Firestore - إنشاء سجل جديد
            console.log('Creating user record in Firestore...');
            await setDoc(doc(db, 'users', user.uid), {
              email: user.email,
              name: user.displayName || user.email?.split('@')[0] || 'مستخدم',
              role: 'admin', // أول مستخدم يكون مدير
              isActive: true,
              createdAt: Timestamp.now()
            });
            
            // جلب البيانات مرة أخرى
            appUser = await usersService.getByEmail(user.email!);
          }
          
          if (appUser) {
            setCurrentUser(appUser);
          }
        } catch (err) {
          console.error('Error fetching user data:', err);
          setError('حدث خطأ في جلب بيانات المستخدم');
        }
      } else {
        setCurrentUser(null);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // تسجيل الدخول
  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    
    try {
      await authService.login(email, password);
      // سيتم تحديث الحالة تلقائياً عبر onAuthChange
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'حدث خطأ غير متوقع';
      
      // ترجمة رسائل الخطأ الشائعة
      if (errorMessage.includes('user-not-found')) {
        setError('البريد الإلكتروني غير مسجل');
      } else if (errorMessage.includes('wrong-password')) {
        setError('كلمة المرور غير صحيحة');
      } else if (errorMessage.includes('invalid-email')) {
        setError('البريد الإلكتروني غير صالح');
      } else if (errorMessage.includes('too-many-requests')) {
        setError('محاولات كثيرة، حاول لاحقاً');
      } else if (errorMessage.includes('invalid-credential')) {
        setError('بيانات الدخول غير صحيحة');
      } else {
        setError(errorMessage);
      }
      
      setLoading(false);
      throw err;
    }
  };

  // تسجيل الخروج
  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setCurrentUser(null);
    } catch (err) {
      console.error('Error logging out:', err);
    } finally {
      setLoading(false);
    }
  };

  // مسح رسالة الخطأ
  const clearError = () => setError(null);

  // التحقق من صلاحية معينة
  const hasPermission = (permission: string): boolean => {
    if (!currentUser) return false;
    
    const permissions: Record<string, string[]> = {
      admin: ['view_all', 'manage_orders', 'manage_drivers', 'manage_restaurants', 'manage_shipments', 'manage_warehouse', 'manage_finances', 'manage_users', 'view_reports', 'manage_settings'],
      employee: ['view_orders', 'manage_orders', 'view_drivers', 'assign_orders', 'view_restaurants'],
      driver: ['view_my_orders', 'update_order_status', 'view_my_archive']
    };
    
    const userPermissions = permissions[currentUser.role] || [];
    return userPermissions.includes(permission) || userPermissions.includes('view_all');
  };

  // اختصارات للتحقق من الأدوار
  const isAdmin = () => currentUser?.role === 'admin';
  const isEmployee = () => currentUser?.role === 'employee';
  const isDriver = () => currentUser?.role === 'driver';

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        currentUser,
        loading,
        error,
        login,
        logout,
        clearError,
        hasPermission,
        isAdmin,
        isEmployee,
        isDriver
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
