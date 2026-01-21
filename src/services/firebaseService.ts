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
import { db } from '../config/firebase';
import type {
  Shipment,
  WarehouseItem,
  Restaurant,
  DeliveryOrder,
  Driver,
  Transaction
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
