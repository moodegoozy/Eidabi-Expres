import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import type {
  Shipment,
  WarehouseItem,
  Restaurant,
  DeliveryOrder,
  Driver,
  Transaction,
  Employee,
  Attendance
} from '../types';

// تحويل التاريخ
const convertTimestamp = (timestamp: Timestamp | Date): Date => {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return timestamp;
};

// ==================== خدمات الشحنات ====================

export const shipmentsService = {
  async getAll(): Promise<Shipment[]> {
    const q = query(collection(db, 'shipments'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt),
      deliveredAt: doc.data().deliveredAt ? convertTimestamp(doc.data().deliveredAt) : undefined
    })) as Shipment[];
  },

  async create(shipment: Omit<Shipment, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'shipments'), {
      ...shipment,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  },

  async update(id: string, data: Partial<Shipment>): Promise<void> {
    await updateDoc(doc(db, 'shipments', id), {
      ...data,
      updatedAt: Timestamp.now()
    });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'shipments', id));
  },

  async getByTrackingNumber(trackingNumber: string): Promise<Shipment | null> {
    const q = query(collection(db, 'shipments'), where('trackingNumber', '==', trackingNumber));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const docData = snapshot.docs[0];
    return {
      id: docData.id,
      ...docData.data(),
      createdAt: convertTimestamp(docData.data().createdAt),
      updatedAt: convertTimestamp(docData.data().updatedAt)
    } as Shipment;
  }
};

// ==================== خدمات المستودع ====================

export const warehouseService = {
  async getAll(): Promise<WarehouseItem[]> {
    const q = query(collection(db, 'warehouse'), orderBy('name'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt)
    })) as WarehouseItem[];
  },

  async create(item: Omit<WarehouseItem, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'warehouse'), {
      ...item,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  },

  async update(id: string, data: Partial<WarehouseItem>): Promise<void> {
    await updateDoc(doc(db, 'warehouse', id), {
      ...data,
      updatedAt: Timestamp.now()
    });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'warehouse', id));
  },

  async getLowStock(): Promise<WarehouseItem[]> {
    const items = await this.getAll();
    return items.filter(item => item.quantity <= item.minQuantity);
  }
};

// ==================== خدمات المطاعم والتموينات ====================

export const restaurantsService = {
  async getAll(): Promise<Restaurant[]> {
    const q = query(collection(db, 'restaurants'), orderBy('name'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt)
    })) as Restaurant[];
  },

  async create(restaurant: Omit<Restaurant, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'restaurants'), {
      ...restaurant,
      createdAt: Timestamp.now()
    });
    return docRef.id;
  },

  async update(id: string, data: Partial<Restaurant>): Promise<void> {
    await updateDoc(doc(db, 'restaurants', id), {
      ...data,
      updatedAt: Timestamp.now()
    });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'restaurants', id));
  }
};

// ==================== خدمات طلبات التوصيل ====================

export const deliveryOrdersService = {
  async getAll(): Promise<DeliveryOrder[]> {
    const q = query(collection(db, 'deliveryOrders'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt),
      deliveredAt: doc.data().deliveredAt ? convertTimestamp(doc.data().deliveredAt) : undefined
    })) as DeliveryOrder[];
  },

  async create(order: Omit<DeliveryOrder, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'deliveryOrders'), {
      ...order,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  },

  async update(id: string, data: Partial<DeliveryOrder>): Promise<void> {
    await updateDoc(doc(db, 'deliveryOrders', id), {
      ...data,
      updatedAt: Timestamp.now()
    });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'deliveryOrders', id));
  }
};

// ==================== خدمات السائقين ====================

export const driversService = {
  async getAll(): Promise<Driver[]> {
    const q = query(collection(db, 'drivers'), orderBy('name'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt)
    })) as Driver[];
  },

  async create(driver: Omit<Driver, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'drivers'), {
      ...driver,
      createdAt: Timestamp.now()
    });
    return docRef.id;
  },

  async update(id: string, data: Partial<Driver>): Promise<void> {
    await updateDoc(doc(db, 'drivers', id), {
      ...data,
      updatedAt: Timestamp.now()
    });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'drivers', id));
  },

  async getAvailable(): Promise<Driver[]> {
    const q = query(
      collection(db, 'drivers'),
      where('isAvailable', '==', true),
      where('isActive', '==', true)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt)
    })) as Driver[];
  }
};

// ==================== خدمات المعاملات المالية ====================

export const transactionsService = {
  async getAll(section?: 'shipping' | 'delivery'): Promise<Transaction[]> {
    let q;
    if (section) {
      q = query(
        collection(db, 'transactions'),
        where('section', '==', section),
        orderBy('createdAt', 'desc')
      );
    } else {
      q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt)
    })) as Transaction[];
  },

  async create(transaction: Omit<Transaction, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'transactions'), {
      ...transaction,
      createdAt: Timestamp.now()
    });
    return docRef.id;
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'transactions', id));
  }
};

// ==================== توليد الأرقام ====================

export const generateTrackingNumber = (): string => {
  const prefix = 'EXP';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
};

export const generateOrderNumber = (): string => {
  const prefix = 'ORD';
  const date = new Date();
  const dateStr = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${dateStr}-${random}`;
};

// ==================== رفع الملفات ====================

export const uploadInvoice = async (file: File, type: 'shipment' | 'delivery', id: string): Promise<string> => {
  const timestamp = Date.now();
  const fileName = `${type}-${id}-${timestamp}-${file.name}`;
  const storageRef = ref(storage, `invoices/${type}/${fileName}`);
  
  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);
  
  return downloadURL;
};

// ==================== خدمات الموظفين ====================

export const employeesService = {
  async getAll(): Promise<Employee[]> {
    const q = query(collection(db, 'employees'), orderBy('name'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      hireDate: convertTimestamp(doc.data().hireDate),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt)
    })) as Employee[];
  },

  async create(employee: Omit<Employee, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'employees'), {
      ...employee,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  },

  async update(id: string, data: Partial<Employee>): Promise<void> {
    await updateDoc(doc(db, 'employees', id), {
      ...data,
      updatedAt: Timestamp.now()
    });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'employees', id));
  },

  async getActive(): Promise<Employee[]> {
    const q = query(
      collection(db, 'employees'),
      where('isActive', '==', true),
      orderBy('name')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      hireDate: convertTimestamp(doc.data().hireDate),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt)
    })) as Employee[];
  }
};

// ==================== خدمات الحضور ====================

export const attendanceService = {
  async getAll(): Promise<Attendance[]> {
    const q = query(collection(db, 'attendance'), orderBy('date', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: convertTimestamp(doc.data().date),
      checkIn: doc.data().checkIn ? convertTimestamp(doc.data().checkIn) : undefined,
      checkOut: doc.data().checkOut ? convertTimestamp(doc.data().checkOut) : undefined,
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt)
    })) as Attendance[];
  },

  async getByEmployee(employeeId: string): Promise<Attendance[]> {
    const q = query(
      collection(db, 'attendance'),
      where('employeeId', '==', employeeId),
      orderBy('date', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: convertTimestamp(doc.data().date),
      checkIn: doc.data().checkIn ? convertTimestamp(doc.data().checkIn) : undefined,
      checkOut: doc.data().checkOut ? convertTimestamp(doc.data().checkOut) : undefined,
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt)
    })) as Attendance[];
  },

  async getByMonth(year: number, month: number): Promise<Attendance[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const q = query(
      collection(db, 'attendance'),
      where('date', '>=', Timestamp.fromDate(startDate)),
      where('date', '<=', Timestamp.fromDate(endDate)),
      orderBy('date', 'desc')
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: convertTimestamp(doc.data().date),
      checkIn: doc.data().checkIn ? convertTimestamp(doc.data().checkIn) : undefined,
      checkOut: doc.data().checkOut ? convertTimestamp(doc.data().checkOut) : undefined,
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt)
    })) as Attendance[];
  },

  async create(attendance: Omit<Attendance, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'attendance'), {
      ...attendance,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  },

  async update(id: string, data: Partial<Attendance>): Promise<void> {
    await updateDoc(doc(db, 'attendance', id), {
      ...data,
      updatedAt: Timestamp.now()
    });
  },

  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'attendance', id));
  },

  // تسجيل حضور
  async checkIn(employeeId: string, employeeName: string): Promise<string> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const attendance: Omit<Attendance, 'id'> = {
      employeeId,
      employeeName,
      date: today,
      checkIn: new Date(),
      status: 'present',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    return await this.create(attendance);
  },

  // تسجيل انصراف
  async checkOut(attendanceId: string): Promise<void> {
    const checkOutTime = new Date();
    await this.update(attendanceId, {
      checkOut: checkOutTime
    });
  },

  // التحقق من وجود حضور اليوم
  async getTodayAttendance(employeeId: string): Promise<Attendance | null> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const q = query(
      collection(db, 'attendance'),
      where('employeeId', '==', employeeId),
      where('date', '>=', Timestamp.fromDate(today)),
      where('date', '<', Timestamp.fromDate(tomorrow))
    );
    
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    
    const docData = snapshot.docs[0];
    return {
      id: docData.id,
      ...docData.data(),
      date: convertTimestamp(docData.data().date),
      checkIn: docData.data().checkIn ? convertTimestamp(docData.data().checkIn) : undefined,
      checkOut: docData.data().checkOut ? convertTimestamp(docData.data().checkOut) : undefined,
      createdAt: convertTimestamp(docData.data().createdAt),
      updatedAt: convertTimestamp(docData.data().updatedAt)
    } as Attendance;
  }
};

// ==================== التحقق من الموقع الجغرافي ====================

// إحداثيات الموقع المسموح (المكتب/الشركة)
const OFFICE_LOCATION = {
  latitude: 17.232518,
  longitude: 42.930818,
  radius: 100 // نطاق مسموح بالأمتار (100 متر)
};

// حساب المسافة بين نقطتين (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // نصف قطر الأرض بالأمتار
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // المسافة بالأمتار
}

export const locationService = {
  // الحصول على الموقع الحالي
  async getCurrentLocation(): Promise<{ latitude: number; longitude: number }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('الموقع الجغرافي غير مدعوم في هذا المتصفح'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        (error) => {
          reject(new Error('فشل الحصول على الموقع الحالي: ' + error.message));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    });
  },

  // التحقق من الموقع (هل داخل النطاق المسموح؟)
  async verifyLocation(): Promise<{ isValid: boolean; distance: number; message: string }> {
    try {
      const currentLocation = await this.getCurrentLocation();
      
      const distance = calculateDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        OFFICE_LOCATION.latitude,
        OFFICE_LOCATION.longitude
      );

      const isValid = distance <= OFFICE_LOCATION.radius;

      return {
        isValid,
        distance: Math.round(distance),
        message: isValid
          ? `✅ موقعك داخل النطاق المسموح (${Math.round(distance)} متر)`
          : `❌ موقعك خارج النطاق المسموح (${Math.round(distance)} متر - يجب أن تكون أقرب من ${OFFICE_LOCATION.radius} متر)`
      };
    } catch (error) {
      return {
        isValid: false,
        distance: -1,
        message: error instanceof Error ? error.message : 'خطأ في التحقق من الموقع'
      };
    }
  },

  // معلومات الموقع المسموح
  getOfficeLocation() {
    return OFFICE_LOCATION;
  }
};
