import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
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
  Timestamp
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import type { AppUser, UserRole } from '../types/auth';

// تحويل التاريخ
const convertTimestamp = (timestamp: Timestamp | Date): Date => {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return timestamp;
};

// ==================== خدمات المصادقة ====================

export const authService = {
  // تسجيل الدخول
  async login(email: string, password: string): Promise<User> {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  },

  // تسجيل الخروج
  async logout(): Promise<void> {
    await signOut(auth);
  },

  // مراقبة حالة المصادقة
  onAuthChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  },

  // الحصول على المستخدم الحالي
  getCurrentUser(): User | null {
    return auth.currentUser;
  }
};

// ==================== خدمات المستخدمين ====================

export const usersService = {
  // جلب جميع المستخدمين
  async getAll(): Promise<AppUser[]> {
    const snapshot = await getDocs(collection(db, 'users'));
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: doc.data().updatedAt ? convertTimestamp(doc.data().updatedAt) : undefined
    })) as AppUser[];
  },

  // جلب مستخدم بواسطة ID (Firebase Auth UID)
  async getById(uid: string): Promise<AppUser | null> {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) return null;
    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: convertTimestamp(docSnap.data().createdAt),
      updatedAt: docSnap.data().updatedAt ? convertTimestamp(docSnap.data().updatedAt) : undefined
    } as AppUser;
  },

  // جلب مستخدم بواسطة البريد الإلكتروني
  async getByEmail(email: string): Promise<AppUser | null> {
    const q = query(collection(db, 'users'), where('email', '==', email));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docData = snapshot.docs[0];
    return {
      id: docData.id,
      ...docData.data(),
      createdAt: convertTimestamp(docData.data().createdAt)
    } as AppUser;
  },

  // إنشاء مستخدم جديد (في Firestore فقط - إنشاء Auth يتم من Firebase Console أو Admin SDK)
  async create(user: Omit<AppUser, 'id' | 'createdAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'users'), {
      ...user,
      createdAt: Timestamp.now()
    });
    
    // إضافة الموظف تلقائياً إلى قسم الموظفين إذا كان موظف أو مندوب
    if (user.role === 'employee' || user.role === 'driver') {
      try {
        // استيراد ديناميكي لتجنب circular dependency
        const { employeesService } = await import('./firebaseService');
        await employeesService.create({
          name: user.name,
          phone: user.phone || '',
          email: user.email,
          position: user.role === 'driver' ? 'مندوب توصيل' : 'موظف',
          department: user.role === 'driver' ? 'delivery' : 'both',
          salary: 0, // يمكن تحديثه لاحقاً
          hireDate: new Date(),
          isActive: true,
          userId: docRef.id, // ربط مع حساب المستخدم
          createdAt: new Date(),
          updatedAt: new Date()
        });
      } catch (error) {
        console.error('خطأ في إضافة الموظف تلقائياً:', error);
      }
    }
    
    return docRef.id;
  },

  // تحديث مستخدم
  async update(id: string, data: Partial<AppUser>): Promise<void> {
    await updateDoc(doc(db, 'users', id), {
      ...data,
      updatedAt: Timestamp.now()
    });
  },

  // حذف مستخدم
  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'users', id));
  },

  // جلب المستخدمين حسب الدور
  async getByRole(role: UserRole): Promise<AppUser[]> {
    const q = query(collection(db, 'users'), where('role', '==', role));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt)
    })) as AppUser[];
  },

  // مزامنة الموظفين والمناديب - إنشاء سجلات للموظفين الموجودين في users ولكن غير موجودين في employees
  async syncEmployees(): Promise<{ synced: number; skipped: number; errors: string[] }> {
    try {
      // استيراد ديناميكي لتجنب circular dependency
      const { employeesService } = await import('./firebaseService');
      
      const allUsers = await this.getAll();
      const allEmployees = await employeesService.getAll();
      
      let synced = 0;
      let skipped = 0;
      const errors: string[] = [];
      
      // فلترة المستخدمين الذين هم موظفين أو مناديب
      const employeeUsers = allUsers.filter(u => u.role === 'employee' || u.role === 'driver');
      
      for (const user of employeeUsers) {
        // التحقق إذا كان الموظف موجود بالفعل
        const existingEmployee = allEmployees.find(e => e.userId === user.id);
        
        if (existingEmployee) {
          skipped++;
          continue;
        }
        
        // إنشاء سجل موظف جديد
        try {
          await employeesService.create({
            name: user.name,
            phone: user.phone || '',
            email: user.email,
            position: user.role === 'driver' ? 'مندوب توصيل' : 'موظف',
            department: user.role === 'driver' ? 'delivery' : 'both',
            salary: 0,
            hireDate: new Date(),
            isActive: true,
            userId: user.id,
            createdAt: new Date(),
            updatedAt: new Date()
          });
          synced++;
        } catch (error) {
          errors.push(`فشل في مزامنة ${user.name}: ${error}`);
        }
      }
      
      return { synced, skipped, errors };
    } catch (error) {
      throw new Error(`خطأ في المزامنة: ${error}`);
    }
  }
};
