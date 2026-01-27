# 🐛 دليل إصلاح الأخطاء الشائعة

## 🔴 أخطاء حرجة

### 1. "FirebaseError: Missing or insufficient permissions"
**السبب:** قواعد Firestore لا تسمح بالعملية

**الحل:**
```bash
# تأكد من نشر القواعد الجديدة
firebase deploy --only firestore:rules

# إذا ظل الخطأ:
# 1. افتح Firebase Console > Firestore Database > Rules
# 2. تأكد من أن القواعد محدّثة
# 3. انتظر 1-2 دقيقة حتى يتم تطبيق التغييرات
```

---

### 2. "Cannot read properties of null (reading 'role')"
**السبب:** المستخدم غير موجود في collection "users"

**الحل:**
```typescript
// سيتم إنشاء المستخدم تلقائياً عند أول تسجيل دخول
// لكن إذا ظل الخطأ:

// 1. افتح Firebase Console > Firestore Database
// 2. ابحث عن collection "users"
// 3. تأكد من وجود document بنفس UID المستخدم
// 4. إذا لم يكن موجود، أنشئه يدوياً:
{
  "email": "admin@eidabi.com",
  "name": "المدير",
  "role": "admin",
  "isActive": true,
  "createdAt": [current_timestamp]
}
```

---

### 3. "Network request failed"
**السبب:** مشكلة في الاتصال أو إعدادات Firebase خاطئة

**الحل:**
```bash
# 1. تحقق من ملف .env
cat .env

# يجب أن يحتوي على:
VITE_FIREBASE_API_KEY=AIzaSyA...
VITE_FIREBASE_AUTH_DOMAIN=eidabi-expres.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=eidabi-expres
...

# 2. إذا كانت الإعدادات صحيحة:
# - تحقق من الاتصال بالإنترنت
# - تحقق من Firebase Console > Settings > Service accounts
```

---

## 🟡 أخطاء متكررة

### 4. "Invalid email or password"
**السبب:** بيانات تسجيل دخول خاطئة

**الحل:**
1. تأكد من صحة الإيميل والباسورد
2. إذا نسيت الباسورد:
   - Firebase Console > Authentication > Users
   - اضغط على المستخدم > Reset password
3. أو أنشئ مستخدم جديد

---

### 5. "User disabled"
**السبب:** المستخدم معطّل في Firebase Auth

**الحل:**
```
Firebase Console > Authentication > Users
1. ابحث عن المستخدم
2. في عمود "Enabled"، تأكد من أنه مفعّل
3. إذا كان معطّل، اضغط عليه واختر "Enable user"
```

---

### 6. البيانات لا تتحدث فوراً
**السبب:** لم يتم استدعاء `refresh*()` بعد العملية

**الحل:**
```typescript
// تأكد من وجود هذا النمط في كل عملية CRUD:
const handleCreate = async () => {
  await entityService.create(data);
  await refreshEntities(); // ⭐ هذا السطر مهم!
  setIsModalOpen(false);
};
```

---

### 7. "Document does not exist"
**السبب:** محاولة قراءة document غير موجود

**الحل:**
```typescript
// أضف معالجة للحالة:
const doc = await getDoc(docRef);
if (!doc.exists()) {
  console.error('Document not found!');
  return null; // أو عرض رسالة للمستخدم
}
return doc.data();
```

---

## 🟢 تحذيرات وملاحظات

### 8. "Timestamp is not a Date"
**السبب:** نسيان استخدام `convertTimestamp()`

**الحل:**
```typescript
// ❌ خطأ:
createdAt: doc.data().createdAt

// ✅ صحيح:
createdAt: convertTimestamp(doc.data().createdAt)
```

---

### 9. حجم Bundle كبير (>500KB)
**ليس خطأ - فقط تحذير**

**التحسين المستقبلي:**
```typescript
// استخدام Lazy Loading للصفحات:
const DeliveryOrdersPage = lazy(() => import('./pages/delivery/DeliveryOrdersPage'));

// في Routes:
<Suspense fallback={<Loading />}>
  <Route path="orders" element={<DeliveryOrdersPage />} />
</Suspense>
```

---

## 🔍 أدوات التشخيص

### فحص Console في المتصفح
```javascript
// اضغط F12 في المتصفح
// ابحث عن رسائل حمراء (Errors)
// أو برتقالية (Warnings)
```

### فحص Network Tab
```
F12 > Network Tab
1. جرّب العملية التي تسبب المشكلة
2. ابحث عن requests باللون الأحمر (Failed)
3. اضغط عليها واقرأ Response
```

### فحص Firebase Console
```
https://console.firebase.google.com/project/eidabi-expres

تحقق من:
1. Authentication > Users (عدد المستخدمين)
2. Firestore Database > Data (البيانات الموجودة)
3. Firestore Database > Rules (القواعد)
4. Firestore Database > Indexes (الفهارس)
```

---

## 📞 الحصول على المساعدة

### إذا ظل الخطأ بعد كل المحاولات:

1. **اجمع المعلومات:**
   ```
   - نص الخطأ الكامل من Console
   - الصفحة/المكان الذي حدث فيه
   - الخطوات التي أدت للخطأ
   - لقطة شاشة (Screenshot)
   ```

2. **ابحث في الملفات:**
   - `PRE_LAUNCH_AUDIT.md` - تقرير شامل
   - `LAUNCH_CHECKLIST.md` - قائمة المراجعة
   - `.github/copilot-instructions.md` - أنماط الكود

3. **راجع الكود:**
   - `src/services/firebaseService.ts` - خدمات Firebase
   - `src/contexts/AuthContext.tsx` - نظام المصادقة
   - `firestore.rules` - قواعد الأمان

---

## 🎯 نصائح للوقاية من الأخطاء

1. **دائماً استدعِ `refresh*()` بعد CRUD**
2. **استخدم `convertTimestamp()` للتواريخ**
3. **أضف `try/catch` لكل عملية async**
4. **تحقق من الصلاحيات قبل العمليات**
5. **اختبر على بيانات تجريبية أولاً**

---

**آخر تحديث:** 26 يناير 2026  
**للاستفسارات:** راجع التوثيق أو افتح Console (F12)
