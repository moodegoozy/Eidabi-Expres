// أنواع البيانات للتطبيق

// ==================== قسم الشحنات والتخزين ====================

export interface Shipment {
  id: string;
  trackingNumber: string;
  senderName: string;
  senderPhone: string;
  senderAddress: string;
  receiverName: string;
  receiverPhone: string;
  receiverAddress: string;
  weight: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
  description: string;
  status: ShipmentStatus;
  price: number;
  paymentStatus: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
  deliveredAt?: Date;
  notes?: string;
}

export type ShipmentStatus = 
  | 'pending'      // في الانتظار
  | 'received'     // تم الاستلام
  | 'in_warehouse' // في المستودع
  | 'in_transit'   // في الطريق
  | 'out_for_delivery' // خارج للتوصيل
  | 'delivered'    // تم التسليم
  | 'returned'     // مرتجع
  | 'cancelled';   // ملغي

export interface WarehouseItem {
  id: string;
  itemCode: string;
  name: string;
  description: string;
  quantity: number;
  minQuantity: number;
  unitPrice: number;
  category: string;
  location: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== قسم توصيل الطلبات ====================

export interface Restaurant {
  id: string;
  name: string;
  phone: string;
  address: string;
  category: 'restaurant' | 'grocery'; // مطعم أو تموينات
  isActive: boolean;
  createdAt: Date;
}

export interface DeliveryOrder {
  id: string;
  orderNumber: string;
  restaurantId: string;
  restaurantName: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: DeliveryStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  driverId?: string;
  driverName?: string;
  createdAt: Date;
  updatedAt: Date;
  deliveredAt?: Date;
  notes?: string;
}

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export type DeliveryStatus = 
  | 'pending'       // في الانتظار
  | 'confirmed'     // تم التأكيد
  | 'preparing'     // قيد التحضير
  | 'ready'         // جاهز للتوصيل
  | 'picked_up'     // تم الاستلام من المطعم
  | 'in_transit'    // في الطريق
  | 'delivered'     // تم التوصيل
  | 'cancelled';    // ملغي

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicleType: string;
  vehicleNumber: string;
  commissionRate: number; // نسبة عمولة المندوب (من رسوم التوصيل)
  isAvailable: boolean;
  isActive: boolean;
  createdAt: Date;
}

// ==================== أنواع مشتركة ====================

export type PaymentStatus = 'pending' | 'paid' | 'partial' | 'refunded';
export type PaymentMethod = 'cash' | 'card' | 'bank_transfer' | 'wallet';

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  referenceId?: string;
  referenceType?: 'shipment' | 'delivery_order';
  createdAt: Date;
  section: 'shipping' | 'delivery';
}

export interface DashboardStats {
  totalShipments: number;
  pendingShipments: number;
  deliveredShipments: number;
  totalDeliveryOrders: number;
  pendingDeliveryOrders: number;
  completedDeliveryOrders: number;
  todayRevenue: number;
  monthlyRevenue: number;
}
