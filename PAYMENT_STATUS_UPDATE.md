# تحديث: إضافة ميزة تحديث حالة الدفع مع رفع الفاتورة

## 📋 نظرة عامة
تم إضافة ميزة تحديث حالة الدفع إلى "تم الدفع" مع إمكانية إرفاق فاتورة اختياريًا في كل من:
- صفحة الشحنات (ShipmentsPage)
- صفحة طلبات التوصيل (DeliveryOrdersPage)

## ✨ الميزات المضافة

### 1. رفع الفاتورات (Invoice Upload)
- **أنواع الملفات المدعومة**: PNG, JPG, JPEG, PDF
- **الحد الأقصى لحجم الملف**: 5 MB
- **التخزين**: Firebase Storage في مسار `invoices/{type}/{filename}`
- **معاينة الملفات**: معاينة فورية للصور قبل الرفع

### 2. واجهة مستخدم فخمة
- نافذة منبثقة (Modal) فخمة مع تدرجات لونية وتأثيرات متحركة
- عرض المبلغ المطلوب دفعه
- زر رفع ملف مع أيقونة وتأثيرات hover
- معاينة الملف المرفق (صورة أو أيقونة PDF)
- مؤشرات تحميل أثناء رفع الملف
- أزرار تأكيد وإلغاء بتصميم فخم

### 3. زر تحديث حالة الدفع
- يظهر فقط للعناصر التي حالة دفعها ليست "تم الدفع"
- تصميم فخم مع تدرج لوني أخضر (emerald)
- تأثيرات hover وscale
- أيقونة دولار ($) معبرة

## 🗂️ الملفات المعدلة

### 1. **src/types/index.ts**
```typescript
// إضافة حقول جديدة للشحنات وطلبات التوصيل
export interface Shipment {
  // ... باقي الحقول
  invoiceUrl?: string;  // رابط الفاتورة المرفوعة
  paidAt?: Date;        // تاريخ الدفع
}

export interface DeliveryOrder {
  // ... باقي الحقول
  invoiceUrl?: string;  // رابط الفاتورة المرفوعة
  paidAt?: Date;        // تاريخ الدفع
}
```

### 2. **src/config/firebase.ts**
```typescript
// إضافة Firebase Storage
import { getStorage } from 'firebase/storage';
export const storage = getStorage(app);
```

### 3. **src/services/firebaseService.ts**
```typescript
// دالة رفع الفاتورات
export const uploadInvoice = async (
  file: File, 
  type: 'shipment' | 'delivery', 
  id: string
): Promise<string> => {
  const timestamp = Date.now();
  const fileName = `${type}-${id}-${timestamp}-${file.name}`;
  const storageRef = ref(storage, `invoices/${type}/${fileName}`);
  
  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);
  
  return downloadURL;
};
```

### 4. **src/components/common/PaymentStatusModal.tsx** (جديد)
مكون جديد بالكامل للتعامل مع تحديث حالة الدفع:

**الخصائص (Props):**
- `isOpen`: حالة فتح/إغلاق النافذة
- `onClose`: دالة الإغلاق
- `onConfirm`: دالة التأكيد (تستقبل رابط الفاتورة الاختياري)
- `itemId`: معرف العنصر (شحنة أو طلب)
- `itemType`: نوع العنصر ('shipment' | 'delivery')
- `currentAmount`: المبلغ المطلوب دفعه

**الوظائف الرئيسية:**
- اختيار ملف وعرض معاينة
- رفع الملف إلى Firebase Storage
- التحقق من نوع وحجم الملف
- عرض حالة التحميل
- التأكيد مع أو بدون فاتورة

### 5. **src/pages/shipping/ShipmentsPage.tsx**
**التعديلات:**
- إضافة state للنافذة المنبثقة: `isPaymentModalOpen`
- إضافة دالة `handlePaymentStatusUpdate` لتحديث حالة الدفع
- إضافة عمود "حالة الدفع" في الجدول
- إضافة زر تحديث حالة الدفع مع أيقونة DollarSign
- إضافة مكون `PaymentStatusModal` في نهاية الصفحة

**كود دالة التحديث:**
```typescript
const handlePaymentStatusUpdate = async (invoiceUrl?: string) => {
  if (!selectedShipment) return;
  
  try {
    await shipmentsService.update(selectedShipment.id, {
      paymentStatus: 'paid',
      paidAt: new Date(),
      ...(invoiceUrl ? { invoiceUrl } : {})
    });
    await refreshShipments();
    setIsPaymentModalOpen(false);
    setSelectedShipment(null);
  } catch (error) {
    console.error('Error updating payment status:', error);
    throw error;
  }
};
```

### 6. **src/pages/delivery/DeliveryOrdersPage.tsx**
**التعديلات:** (نفس التعديلات في ShipmentsPage)
- إضافة state للنافذة المنبثقة
- إضافة دالة `handlePaymentStatusUpdate`
- إضافة عمود "حالة الدفع" في الجدول
- إضافة زر تحديث مع أيقونة
- إضافة مكون `PaymentStatusModal`
- تحديث `colSpan` من 8 إلى 9 للصف الفارغ

## 🎨 التصميم والتأثيرات

### ألوان التدرج المستخدمة:
- **زر تحديث الدفع**: `from-emerald-500 to-green-600`
- **رأس النافذة**: `from-emerald-600 via-green-600 to-teal-600`
- **زر التأكيد**: `from-emerald-500 via-green-500 to-teal-500`
- **منطقة رفع الملف**: `from-blue-50 to-indigo-50`

### التأثيرات المتحركة:
- ✨ تأثير scale على hover للأزرار
- 💫 تأثير pulse على العناصر النشطة
- 🌊 تأثير slide للنصوص المتحركة
- 🔄 مؤشر تحميل دائري أثناء الرفع
- 🎭 تأثير fade للظهور والاختفاء

## 📱 طريقة الاستخدام

### للمستخدم:
1. افتح صفحة الشحنات أو طلبات التوصيل
2. ابحث عن العنصر الذي تريد تحديث حالة دفعه
3. في عمود "حالة الدفع"، اضغط على زر الدولار ($) الأخضر
4. في النافذة المنبثقة:
   - اضغط "📁 اختر ملف" لرفع فاتورة (اختياري)
   - أو اضغط "✅ تأكيد الدفع" مباشرة بدون فاتورة
5. انتظر حتى يتم رفع الملف (إن وجد) وتحديث الحالة
6. ستتحول حالة الدفع إلى "تم الدفع" تلقائيًا

### للمطور:
```typescript
// استخدام المكون في أي صفحة
<PaymentStatusModal
  isOpen={isPaymentModalOpen}
  onClose={() => setIsPaymentModalOpen(false)}
  onConfirm={handlePaymentStatusUpdate}
  currentAmount={item.total}
  itemType="shipment" // أو "delivery"
  itemId={item.id}
/>
```

## 🔐 قواعد Firebase Storage

تأكد من إضافة القواعد التالية في **Firebase Console > Storage > Rules**:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /invoices/{type}/{filename} {
      // السماح بالقراءة للمستخدمين المصادق عليهم
      allow read: if request.auth != null;
      
      // السماح بالكتابة للمستخدمين المصادق عليهم
      // وبحد أقصى 5 ميجابايت
      allow write: if request.auth != null 
                   && request.resource.size < 5 * 1024 * 1024
                   && request.resource.contentType.matches('image/.*|application/pdf');
    }
  }
}
```

## 📊 بنية البيانات في Firestore

عند تحديث حالة الدفع، يتم حفظ البيانات التالية:

```typescript
{
  paymentStatus: 'paid',           // الحالة الجديدة
  paidAt: Timestamp.now(),         // وقت الدفع
  invoiceUrl: 'https://...',       // رابط الفاتورة (اختياري)
  updatedAt: Timestamp.now()       // وقت التحديث
}
```

## 🧪 الاختبار

### اختبار رفع الصور:
1. اختر ملف PNG أو JPG
2. تحقق من ظهور المعاينة
3. اضغط تأكيد وتحقق من رفع الملف
4. افتح رابط الفاتورة من عرض التفاصيل

### اختبار رفع PDF:
1. اختر ملف PDF
2. تحقق من ظهور أيقونة PDF
3. اضغط تأكيد وتحقق من رفع الملف

### اختبار بدون فاتورة:
1. افتح النافذة
2. اضغط "تأكيد الدفع" مباشرة بدون رفع ملف
3. تحقق من تحديث الحالة بنجاح

### اختبار التحقق من الملفات:
1. حاول رفع ملف أكبر من 5 MB (يجب أن يظهر تنبيه)
2. حاول رفع ملف بصيغة غير مدعومة (يجب أن يظهر تنبيه)

## 🚀 الإصدار والنشر

```bash
# بناء التطبيق
npm run build

# نشر على Firebase
firebase deploy --only hosting

# رابط التطبيق المباشر
https://eidabi-expres.web.app
```

## 📝 ملاحظات مهمة

1. **الأمان**: تأكد من تفعيل Firebase Authentication قبل الاستخدام
2. **الأداء**: الملفات تُرفع مباشرة إلى Firebase Storage بدون ضغط
3. **التكلفة**: راقب استهلاك Storage وBandwidth في Firebase Console
4. **النسخ الاحتياطي**: الفواتير المرفوعة لا تُحذف تلقائيًا عند حذف العنصر
5. **التوافق**: الميزة متوافقة مع جميع المتصفحات الحديثة

## 🐛 معالجة الأخطاء

الميزة تتضمن معالجة شاملة للأخطاء:
- ❌ فشل رفع الملف → رسالة خطأ واضحة
- ❌ ملف كبير جدًا → تنبيه مباشر
- ❌ نوع ملف غير صحيح → تنبيه مباشر
- ❌ فشل التحديث في Firestore → catch error ورسالة

## 📞 الدعم

في حالة وجود مشاكل:
1. تحقق من Console للأخطاء
2. تحقق من قواعد Firebase Storage
3. تحقق من صلاحيات المستخدم في Firebase Auth
4. تحقق من حجم ونوع الملف المرفوع

---

**تاريخ التحديث**: 26 يناير 2025  
**الإصدار**: 2.0.0  
**الحالة**: ✅ مكتمل ومنشور
