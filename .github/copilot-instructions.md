# Copilot Instructions - العيدابي اكسبرس

## نظرة عامة على المشروع
نظام محاسبي متكامل لمحل توصيل طلبات، مبني بـ React 19 + TypeScript + Vite + Firebase Firestore. التطبيق يدعم RTL (اتجاه من اليمين لليسار) والواجهة بالعربية.

## بنية المشروع

### القسمان الرئيسيان
1. **Shipping (الشحنات)** - `/shipping/*`: إدارة الشحنات، المستودع، والتتبع
2. **Delivery (التوصيل)** - `/delivery/*`: طلبات توصيل المطاعم، السائقين، والمطاعم

### المكونات الأساسية
- **`src/contexts/AppContext.tsx`**: مزود الحالة المركزي - يحتوي على جميع البيانات و `refresh*` functions
- **`src/services/firebaseService.ts`**: خدمات CRUD لكل كيان (shipments, warehouse, restaurants, drivers, deliveryOrders, transactions)
- **`src/types/index.ts`**: تعريفات TypeScript لجميع الأنواع

## أنماط الكود المتبعة

### نمط الخدمات (Service Pattern)
```typescript
// كل كيان له service object في firebaseService.ts
export const shipmentsService = {
  async getAll(): Promise<Shipment[]> { ... },
  async create(shipment: Omit<Shipment, 'id'>): Promise<string> { ... },
  async update(id: string, data: Partial<Shipment>): Promise<void> { ... },
  async delete(id: string): Promise<void> { ... }
};
```

### استخدام Context
```typescript
// في أي component، استخدم useApp() للوصول للبيانات
const { deliveryOrders, restaurants, refreshDeliveryOrders } = useApp();
```

### نمط الصفحات
الصفحات تتبع هيكل موحد:
- `useState` للـ modal state و form data
- `useApp()` للبيانات
- CRUD operations عبر `*Service` ثم `refresh*()` لتحديث الحالة

## اصطلاحات مهمة

### RTL و اللغة العربية
- جميع الصفحات تستخدم `dir="rtl"` (راجع [MainLayout.tsx](src/layouts/MainLayout.tsx))
- النصوص والتعليقات بالعربية
- استخدم `text-right` في Tailwind للعناصر النصية

### أنواع الحالات (Status Types)
- **ShipmentStatus**: `pending | received | in_warehouse | in_transit | out_for_delivery | delivered | returned | cancelled`
- **DeliveryStatus**: `pending | confirmed | preparing | ready | picked_up | in_transit | delivered | cancelled`
- **PaymentStatus**: `pending | paid | partial | refunded`

### تحويل التواريخ
Firebase Timestamp يجب تحويله عبر `convertTimestamp()` في firebaseService:
```typescript
createdAt: convertTimestamp(doc.data().createdAt)
```

## أوامر التطوير
```bash
npm run dev      # تشغيل dev server
npm run build    # بناء للإنتاج (tsc + vite build)
npm run lint     # فحص ESLint
```

## Firebase Configuration
المتغيرات البيئية تبدأ بـ `VITE_FIREBASE_*` (راجع [firebase.ts](src/config/firebase.ts)):
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, etc.

## مكونات UI المشتركة
- **`DataTable<T>`**: جدول عام مع بحث وأعمدة قابلة للتخصيص
- **`Modal`**: مودال قابل لإعادة الاستخدام
- **`StatusBadge`**: عرض حالات بألوان مختلفة
- **`StatsCard`**: بطاقة إحصائيات للداشبورد

## ملاحظات للتطوير
- عند إضافة كيان جديد: أضف Type في `types/index.ts` → Service في `firebaseService.ts` → State في `AppContext.tsx`
- استخدم `date-fns` مع `ar` locale للتواريخ
- الأيقونات من `lucide-react`
