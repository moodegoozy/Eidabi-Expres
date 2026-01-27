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
  invoiceUrl?: string;
  paidAt?: Date;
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
  invoiceUrl?: string;
  paidAt?: Date;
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

// ==================== قسم الموظفين والحضور ====================

export interface Employee {
  id: string;
  name: string;
  phone: string;
  email?: string;
  position: string; // المسمى الوظيفي
  department: 'shipping' | 'delivery' | 'both'; // القسم
  salary: number; // الراتب الأساسي الشهري
  hireDate: Date; // تاريخ التعيين
  isActive: boolean;
  userId?: string; // ربط مع حساب المستخدم في Auth
  createdAt: Date;
  updatedAt: Date;
  notes?: string;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: Date; // تاريخ اليوم
  checkIn?: Date; // وقت الحضور
  checkOut?: Date; // وقت الانصراف
  status: AttendanceStatus;
  workingHours?: number; // عدد ساعات العمل
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type AttendanceStatus = 
  | 'present'   // حاضر
  | 'absent'    // غائب
  | 'late'      // متأخر
  | 'leave'     // إجازة
  | 'half_day'; // نصف يوم

export interface MonthlyAttendanceReport {
  employeeId: string;
  employeeName: string;
  month: number; // 1-12
  year: number;
  totalDays: number; // إجمالي أيام الشهر
  presentDays: number; // أيام الحضور
  absentDays: number; // أيام الغياب
  lateDays: number; // أيام التأخير
  leaveDays: number; // أيام الإجازة
  halfDays: number; // أيام نصف يوم
  totalWorkingHours: number; // إجمالي ساعات العمل
  salary: number; // الراتب الأساسي
  deductions: number; // الخصومات (غياب/تأخير)
  finalSalary: number; // الراتب النهائي
}
