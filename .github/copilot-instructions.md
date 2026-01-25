# Copilot Instructions - العيدابي اكسبرس

نظام محاسبي لمحل توصيل طلبات | React 19 + TypeScript + Vite + Firebase Firestore | **واجهة عربية RTL**

## البنية الأساسية
```
Firebase Auth → AuthContext (useAuth) → ProtectedRoute → Pages
Firebase Firestore → firebaseService.ts → AppContext (useApp) → Pages
```

### القسمان الرئيسيان
| القسم | المسار | الكيانات |
|-------|--------|----------|
| **الشحن** | `/shipping/*` | `shipments`, `warehouse`, `transactions` |
| **التوصيل** | `/delivery/*` | `deliveryOrders`, `restaurants`, `drivers` |

### نظام الأدوار (types/auth.ts)
- `admin`: صلاحيات كاملة
- `employee`: إدارة الطلبات والتعيين
- `driver`: عرض وتحديث طلباته فقط → صفحة `/driver`

## أنماط الكود الإلزامية

### ⚠️ قاعدة Refresh الذهبية
بعد كل CRUD **يجب** استدعاء `refresh*()` لتحديث الحالة:
```typescript
const { deliveryOrders, refreshDeliveryOrders } = useApp();

const handleCreate = async () => {
  await deliveryOrdersService.create(data);
  await refreshDeliveryOrders(); // ← إلزامي!
  setIsModalOpen(false);
};
```

### نمط الخدمات (firebaseService.ts)
```typescript
export const entityService = {
  async getAll(): Promise<Entity[]> {
    // استخدم convertTimestamp للتواريخ دائماً
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt)
    })) as Entity[];
  },
  async create(item: Omit<Entity, 'id'>): Promise<string> {
    // Timestamp.now() للتواريخ الجديدة
    await addDoc(collection(db, 'entities'), {
      ...item,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
  }
};
```

### توليد الأرقام
```typescript
generateTrackingNumber() // EXP-TIMESTAMP-RANDOM (للشحنات)
generateOrderNumber()    // ORD-YYYYMMDD-RANDOM (للطلبات)
```

## اصطلاحات إلزامية

| الموضوع | القاعدة |
|---------|---------|
| اللغة | **كل النصوص والتعليقات بالعربية** |
| RTL | `dir="rtl"` في MainLayout + Tailwind `text-right` |
| التواريخ | `format(date, 'pattern', { locale: ar })` من `date-fns` |
| الأيقونات | `lucide-react` فقط |
| الحالات | استخدم `StatusBadge` مع `type: 'shipment' | 'delivery' | 'payment'` |

### أنواع الحالات (types/index.ts)
- `ShipmentStatus`: pending → received → in_warehouse → in_transit → out_for_delivery → delivered/returned/cancelled
- `DeliveryStatus`: pending → confirmed → preparing → ready → picked_up → in_transit → delivered/cancelled
- `PaymentStatus`: pending | paid | partial | refunded

## مكونات UI مشتركة (components/common/)
- `DataTable<T>`: جدول مع بحث وإجراءات
- `Modal`: نوافذ منبثقة
- `StatusBadge`: شارات الحالة الملونة
- `StatsCard`: بطاقات الإحصائيات

## إضافة كيان جديد
1. أضف Type في `types/index.ts`
2. أضف Service في `firebaseService.ts` (لا تنسَ `convertTimestamp`)
3. أضف State + Refresh في `AppContext.tsx`
4. أنشئ الصفحة باستخدام نمط `DeliveryOrdersPage.tsx`

## Firestore Collections
`shipments` | `warehouse` | `restaurants` | `drivers` | `deliveryOrders` | `transactions` | `users`

## أوامر التطوير
```bash
npm run dev    # http://localhost:5173
npm run build  # TypeScript check + Vite build
npm run lint   # ESLint
```

## ملاحظات Firebase
- متغيرات البيئة في `.env` بصيغة `VITE_FIREBASE_*`
- Firestore rules في `firestore.rules`
- الفهارس في `firestore.indexes.json`
