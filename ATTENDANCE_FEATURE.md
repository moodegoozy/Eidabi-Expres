# ✅ ميزة تسجيل الحضور بالخريطة التفاعلية

## 🎯 الهدف
إضافة نظام تسجيل حضور وانصراف للموظفين والمندوبين مع **التحقق من الموقع الجغرافي** باستخدام خريطة Google Maps التفاعلية.

---

## ✨ الميزات المنفذة

### 1️⃣ **صفحة تسجيل الحضور للموظفين** (`/my-attendance`)
- ✅ **Header فخم**: تصميم أزرق متدرج مع أيقونات
- ✅ **بطاقة حضور اليوم**: 
  - عرض حالة الحضور (لم يتم التسجيل / تم الحضور / تم الانصراف)
  - زر تسجيل حضور مع التحقق من الموقع
  - زر تسجيل انصراف (يظهر بعد الحضور فقط)
  - عرض وقت الحضور والانصراف
- ✅ **بطاقة حالة الموقع**:
  - عرض المسافة الحالية من المكتب
  - تحديث تلقائي للموقع كل 30 ثانية
  - زر تحديث يدوي
  - دائرة ملونة تعكس الحالة (أخضر/أحمر)
- ✅ **خريطة تفاعلية كبيرة** (500px):
  - عرض موقع المكتب على Google Maps
  - معلومات تفصيلية: الإحداثيات، النطاق المسموح (100 متر)
  - تحديث تلقائي للموقع الحالي

### 2️⃣ **تبويب الحضور في لوحة المندوب** (`/driver`)
- ✅ **تبويب ثالث "الحضور"** في DriverDashboard
- ✅ نفس الميزات الكاملة للموظفين
- ✅ تصميم متناسق مع بقية Dashboard

### 3️⃣ **بطاقة الحضور في الصفحة الرئيسية**
- ✅ بطاقة خضراء متدرجة للموظفين والمندوبين فقط
- ✅ 4 features واضحة:
  - 📍 تحديد الموقع الجغرافي
  - 🕐 تسجيل وقت الحضور
  - 🚪 تسجيل وقت الانصراف
  - 📊 متابعة السجلات

### 4️⃣ **Sidebar محدّث**
- ✅ روابط جديدة لقسم الحضور (attendanceLinks)
- ✅ تصميم أخضر متدرج لقسم الحضور
- ✅ أيقونة Calendar للحضور
- ✅ colors مخصصة: 
  - Background: `bg-gradient-to-b from-slate-900 via-green-900 to-slate-950`
  - Glow: `bg-green-500/10`
  - Buttons: `bg-gradient-to-r from-green-500 to-green-600`

---

## 🔐 الصلاحيات

| الدور | الوصول |
|------|--------|
| **admin** | ❌ لا يحتاج (للإدارة فقط) |
| **employee** | ✅ `/my-attendance` |
| **driver** | ✅ `/driver` (تبويب الحضور) |

---

## 🗂️ الملفات المعدلة

### 1. `src/pages/attendance/EmployeeAttendancePage.tsx` (357 سطر - جديد)
```tsx
// صفحة كاملة للموظفين لتسجيل الحضور
- Header فخم بتصميم أزرق متدرج
- بطاقة حضور اليوم (check-in/check-out)
- بطاقة حالة الموقع مع زر تحديث
- خريطة تفاعلية Google Maps (500px)
- معلومات تفصيلية عن الموقع
```

### 2. `src/pages/driver/DriverDashboard.tsx` (456 → 724 سطر)
```tsx
// تم إضافة:
- type TabType = 'active' | 'archive' | 'attendance'
- تبويب ثالث "الحضور" مع نفس UI EmployeeAttendancePage
- state: locationStatus, checkingLocation, attendanceLoading, todayAttendance
- functions: checkLocation, handleCheckIn, handleCheckOut
```

### 3. `src/App.tsx`
```tsx
// تم إضافة:
import EmployeeAttendancePage from './pages/attendance/EmployeeAttendancePage';

<Route path="/my-attendance" element={
  <ProtectedRoute allowedRoles={['employee', 'driver']}>
    <MainLayout section="attendance" />
  </ProtectedRoute>
}>
  <Route index element={<EmployeeAttendancePage />} />
</Route>
```

### 4. `src/layouts/MainLayout.tsx`
```tsx
// تم تحديث:
interface MainLayoutProps {
  section: 'shipping' | 'delivery' | 'employees' | 'attendance'; // ✅ أضيف attendance
}
```

### 5. `src/components/common/Sidebar.tsx`
```tsx
// تم إضافة:
const attendanceLinks = [
  { to: '/my-attendance', icon: Calendar, label: 'تسجيل الحضور', adminOnly: false },
];

const isAttendance = section === 'attendance';

// تم استخدام isAttendance في:
- Background gradient (green-900)
- Glow effect (green-500/10)
- Subtitle (تسجيل الحضور والانصراف)
- Toggle button (green-500 to green-600)
- Active link background (green-500/30)
- Decorative card (green-500/10)
- Icon color (green-400)
```

### 6. `src/pages/HomePage.tsx`
```tsx
// تم إضافة:
const isEmployee = currentUser?.role === 'employee';
const isDriver = currentUser?.role === 'driver';

{(isEmployee || isDriver) && (
  <Link to="/my-attendance" className="...">
    {/* بطاقة خضراء لتسجيل الحضور */}
  </Link>
)}
```

---

## 🌍 التحقق من الموقع الجغرافي

### `locationService` في `firebaseService.ts`

```typescript
// إحداثيات الموقع المسموح (المكتب/الشركة)
const OFFICE_LOCATION = {
  latitude: 17.232518,
  longitude: 42.930818,
  radius: 100 // نطاق مسموح بالأمتار (100 متر)
};

locationService.getCurrentLocation() // الحصول على موقع المستخدم
locationService.verifyLocation() // التحقق من الموقع (داخل/خارج النطاق)
locationService.getOfficeLocation() // الحصول على معلومات الموقع المسموح
```

### آلية التحقق
1. **الحصول على الموقع الحالي**: باستخدام `navigator.geolocation`
2. **حساب المسافة**: Haversine formula لحساب المسافة بين نقطتين
3. **التحقق**: إذا كانت المسافة ≤ 100 متر → ✅ مسموح
4. **رسالة واضحة**: عرض المسافة والحالة للمستخدم

---

## 🗺️ خريطة Google Maps

### الإعدادات
```tsx
const officeLocation = locationService.getOfficeLocation();
const mapUrl = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3748.123456789!2d${officeLocation.longitude}!3d${officeLocation.latitude}!...`;
```

### الميزات
- ✅ عرض موقع المكتب بدقة
- ✅ زوم تلقائي (zoom=15)
- ✅ تكبير/تصغير تفاعلي
- ✅ تصميم responsive

---

## 💾 البيانات المحفوظة (Firestore)

### Collection: `attendance`
```typescript
interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: Date; // تاريخ اليوم (00:00:00)
  checkIn?: Date; // وقت الحضور
  checkOut?: Date; // وقت الانصراف
  status: AttendanceStatus;
  workingHours?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

type AttendanceStatus = 
  | 'present'   // حاضر
  | 'absent'    // غائب
  | 'late'      // متأخر
  | 'leave'     // إجازة
  | 'half_day'; // نصف يوم
```

### Queries
```typescript
// الحضور اليوم لموظف معين
attendanceService.getTodayAttendance(employeeId)

// تسجيل حضور
attendanceService.checkIn(employeeId, employeeName)

// تسجيل انصراف
attendanceService.checkOut(attendanceId)
```

---

## 🎨 التصميم

### ألوان قسم الحضور (أخضر)
- **Background**: `from-slate-900 via-green-900 to-slate-950`
- **Glow**: `bg-green-500/10`
- **Button**: `from-green-500 to-green-600`
- **Active Link**: `from-green-500/30 to-green-600/20 shadow-green-500/10`
- **Decorative Card**: `from-green-500/10 to-green-600/5 border-green-400/20`
- **Icon**: `text-green-400`

### Gradient Header (EmployeeAttendancePage)
```css
bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800
absolute inset-0 bg-gradient-to-r from-blue-600/20 via-indigo-600/20 to-purple-600/20
```

---

## ✅ الاختبارات

### تسجيل الدخول كموظف
1. ✅ رؤية بطاقة "تسجيل الحضور" في الصفحة الرئيسية
2. ✅ الذهاب إلى `/my-attendance`
3. ✅ رؤية الخريطة وحالة الموقع
4. ✅ تسجيل حضور (التحقق من الموقع)
5. ✅ عرض وقت الحضور
6. ✅ تسجيل انصراف

### تسجيل الدخول كمندوب
1. ✅ رؤية بطاقة "تسجيل الحضور" في الصفحة الرئيسية
2. ✅ الذهاب إلى `/driver`
3. ✅ رؤية 3 تبويبات (الطلبات، الأرشيف، **الحضور**)
4. ✅ النقر على تبويب "الحضور"
5. ✅ رؤية نفس UI الموظفين
6. ✅ تسجيل حضور/انصراف

---

## 🚀 النشر

### Build Output
```bash
✓ 2597 modules transformed
dist/index.html                     0.69 kB │ gzip:   0.44 kB
dist/assets/index-CJemuQQO.css    186.77 kB │ gzip:  19.64 kB
dist/assets/index-CounodRh.js   1,012.93 kB │ gzip: 264.30 kB
✓ built in 6.63s
```

### Firebase Deploy
```bash
✔  Deploy complete!
Hosting URL: https://eidabi-expres.web.app
```

---

## 📝 ملاحظات مهمة

### 1. الموقع الجغرافي
- **يجب السماح** بالوصول للموقع في المتصفح
- النطاق المسموح: **100 متر** من المكتب
- التحديث التلقائي: كل **30 ثانية**

### 2. التحديثات المستقبلية الممكنة
- ⭐ إضافة تقارير الحضور الشهرية
- ⭐ إضافة إشعارات للتأخير
- ⭐ إضافة طلبات الإجازات
- ⭐ إضافة حساب ساعات العمل الإضافية

### 3. الصلاحيات
- المدير (`admin`): لا يحتاج لتسجيل حضور (للإدارة فقط)
- الموظف (`employee`): يسجل عبر `/my-attendance`
- المندوب (`driver`): يسجل عبر تبويب الحضور في `/driver`

---

## 🎉 الخلاصة

تم تنفيذ نظام تسجيل حضور كامل ومتكامل مع:
- ✅ **التحقق من الموقع الجغرافي** (GPS)
- ✅ **خريطة Google Maps تفاعلية**
- ✅ **صفحة مخصصة للموظفين**
- ✅ **تبويب منفصل للمندوبين**
- ✅ **بطاقة في الصفحة الرئيسية**
- ✅ **Sidebar محدّث بألوان أخضر**
- ✅ **تصميم فخم ومتناسق**
- ✅ **Deploy ناجح** على Firebase

---

**تاريخ التنفيذ**: 2025-01-26  
**الحالة**: ✅ مكتمل ومنشور  
**الرابط المباشر**: https://eidabi-expres.web.app
