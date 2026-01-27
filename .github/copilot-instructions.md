# Copilot Instructions - نهج ستار

نظام محاسبي لمحل توصيل طلبات | React 19 + TypeScript + Vite + Firebase Firestore | **واجهة عربية RTL**

## البنية الأساسية والمسارات
```
Firebase Auth → AuthContext (useAuth) → ProtectedRoute → Pages
Firebase Firestore → firebaseService.ts → AppContext (useApp) → Pages
```

### القسمان الرئيسيان
| القسم | المسار | الكيانات | الصلاحيات |
|-------|--------|----------|----------|
| **الشحن** | `/shipping/*` | `shipments`, `warehouse`, `transactions` | `admin` فقط |
| **التوصيل** | `/delivery/*` | `deliveryOrders`, `restaurants`, `drivers` | `admin`, `employee` |
| **المندوب** | `/driver` | عرض طلباته فقط | `driver` فقط |

### نظام الأدوار (types/auth.ts + App.tsx)
- `admin`: صلاحيات كاملة - الوصول لكل الأقسام والإعدادات
- `employee`: إدارة طلبات التوصيل، تعيين السائقين، عرض المطاعم والسائقين
- `driver`: عرض وتحديث طلباته فقط → `/driver` dashboard منفصل
- **ProtectedRoute**: يتحقق من الأدوار قبل الوصول لأي صفحة (`allowedRoles` prop)

## أنماط الكود الإلزامية

### ⚠️ قاعدة Refresh الذهبية (أهم قاعدة!)
بعد **كل** عملية CRUD **يجب** استدعاء `refresh*()` لتحديث الحالة العامة:
```typescript
const { deliveryOrders, refreshDeliveryOrders } = useApp();

const handleCreate = async () => {
  await deliveryOrdersService.create(data);
  await refreshDeliveryOrders(); // ← إلزامي! بدونها لن يظهر التحديث
  setIsModalOpen(false);
};

const handleUpdate = async (id: string) => {
  await deliveryOrdersService.update(id, data);
  await refreshDeliveryOrders(); // ← إلزامي حتى في التحديث!
};
```

### نمط الخدمات (firebaseService.ts)
```typescript
// ⚠️ دالة convertTimestamp إلزامية لكل حقول التاريخ من Firestore
const convertTimestamp = (timestamp: Timestamp | Date): Date => {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return timestamp;
};

export const entityService = {
  async getAll(): Promise<Entity[]> {
    const q = query(collection(db, 'entities'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: convertTimestamp(doc.data().createdAt),
      updatedAt: convertTimestamp(doc.data().updatedAt),
      // ⚠️ حول كل حقل تاريخ اختياري أيضاً
      deliveredAt: doc.data().deliveredAt ? convertTimestamp(doc.data().deliveredAt) : undefined,
      paidAt: doc.data().paidAt ? convertTimestamp(doc.data().paidAt) : undefined
    })) as Entity[];
  },
  
  async create(item: Omit<Entity, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'entities'), {
      ...item,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now()
    });
    return docRef.id;
  },
  
  async update(id: string, data: Partial<Entity>): Promise<void> {
    await updateDoc(doc(db, 'entities', id), {
      ...data,
      updatedAt: Timestamp.now() // ← إلزامي في كل تحديث!
    });
  },
  
  async delete(id: string): Promise<void> {
    await deleteDoc(doc(db, 'entities', id));
  }
};
```

### نمط المصادقة والمستخدمين (authService.ts + AuthContext.tsx)
- **AuthContext**: يدير حالة المصادقة + يربط Firebase Auth بـ Firestore users collection
- **onAuthChange**: يراقب تسجيل الدخول ويجلب بيانات المستخدم من Firestore تلقائياً
- **أول مستخدم**: يتم إنشاؤه كـ `admin` تلقائياً في AuthContext
- **usersService**: إدارة المستخدمين (إضافة، تعديل، حذف) - للمديرين فقط

### توليد الأرقام (firebaseService.ts)
```typescript
generateTrackingNumber() // EXP-{TIMESTAMP36}-{RANDOM} مثال: EXP-LMXYZ123-AB4F
generateOrderNumber()    // ORD-{YYYYMMDD}-{RANDOM} مثال: ORD-20260126-AB4F
```

### نمط الصفحات (DeliveryOrdersPage.tsx مثال)
```typescript
const MyPage: React.FC = () => {
  // 1. استدعِ useApp() للحصول على البيانات والدوال
  const { entities, refreshEntities } = useApp();
  
  // 2. حالة المكونات المحلية
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Entity | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  
  // 3. معالج CRUD يجب أن ينهي بـ refresh
  const handleCreate = async () => {
    setLoading(true);
    try {
      await entityService.create(formData);
      await refreshEntities(); // ← إلزامي!
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('خطأ في الإنشاء:', error);
      alert('حدث خطأ أثناء حفظ البيانات'); // ← رسالة بالعربية
    } finally {
      setLoading(false);
    }
  };
  
  // 4. البحث والتصفية (محلية - client-side filtering)
  const filteredData = entities.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <div className="p-6">
      <StatsCard /> {/* إحصائيات */}
      <DataTable data={filteredData} /> {/* الجدول */}
      <Modal isOpen={isModalOpen} /> {/* النافذة المنبثقة */}
    </div>
  );
};
```

### نمط تحديث حالة الدفع (PaymentStatusModal)
```typescript
// مكون مشترك لتحديث حالة الدفع مع إمكانية رفع فاتورة
<PaymentStatusModal
  isOpen={isPaymentModalOpen}
  onClose={() => setIsPaymentModalOpen(false)}
  onConfirm={handlePaymentStatusUpdate}
  currentAmount={selectedOrder?.total || 0}
  itemType="delivery" // أو "shipment"
  itemId={selectedOrder?.id || ''}
/>

// معالج التحديث
const handlePaymentStatusUpdate = async (invoiceUrl?: string) => {
  await deliveryOrdersService.update(selectedOrder.id, {
    paymentStatus: 'paid',
    paidAt: new Date(),
    ...(invoiceUrl ? { invoiceUrl } : {})
  });
  await refreshDeliveryOrders(); // ← لا تنسى!
};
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
- `PaymentStatusModal`: نافذة تحديث حالة الدفع مع رفع فاتورة اختيارية

## إضافة كيان جديد (Checklist)
1. **أضف Type** في [types/index.ts](../src/types/index.ts):
   ```typescript
   export interface MyEntity {
     id: string;
     name: string;
     createdAt: Date;
     updatedAt: Date;
   }
   ```
2. **أضف Service** في [firebaseService.ts](../src/services/firebaseService.ts):
   - استخدم نمط `entityService` أعلاه
   - **لا تنسَ** `convertTimestamp` لجميع حقول التاريخ
   - أضف `updatedAt: Timestamp.now()` في `create` و `update`
3. **أضف State + Refresh** في [AppContext.tsx](../src/contexts/AppContext.tsx):
   ```typescript
   const [myEntities, setMyEntities] = useState<MyEntity[]>([]);
   const refreshMyEntities = async () => { /* ... */ };
   ```
4. **أنشئ الصفحة** باستخدام نمط [DeliveryOrdersPage.tsx](../src/pages/delivery/DeliveryOrdersPage.tsx):
   - استخدم `useApp()` للبيانات
   - اتبع نمط CRUD مع `refresh*()` بعد كل عملية
   - استخدم `DataTable`, `Modal`, `StatusBadge` من `components/common`

## Firestore Collections
`shipments` | `warehouse` | `restaurants` | `drivers` | `deliveryOrders` | `transactions` | `users`

## أوامر التطوير
```bash
npm run dev    # http://localhost:5173
npm run build  # TypeScript check + Vite build
npm run lint   # ESLint
npm run preview # Preview production build locally
```

## ملاحظات Firebase
- متغيرات البيئة في `.env` بصيغة `VITE_FIREBASE_*`
- Firestore rules في `firestore.rules`
- الفهارس في `firestore.indexes.json`
- Firebase Storage لتخزين الفواتير (invoices/)
- التسجيل: `firebase deploy` لنشر التطبيق + القواعد

## نصائح تطوير مهمة
- **لا تستخدم `useEffect` لجلب البيانات** - البيانات موجودة بالفعل في AppContext
- **البحث والتصفية محلية** - لا ترسل استعلامات Firestore جديدة للبحث
- **رسائل الخطأ بالعربية** - استخدم `alert()` أو Toast مع رسائل عربية واضحة
- **Loading states** - استخدم `loading` state لتعطيل الأزرار أثناء العمليات
- **Form validation** - استخدم `required` في HTML + `try-catch` في معالجات النماذج
- **الإحصائيات** - احسبها محلياً من البيانات الموجودة بـ `filter()` و `reduce()`
