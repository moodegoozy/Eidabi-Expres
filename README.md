# العيدابي اكسبرس - نظام محاسبي متكامل

نظام محاسبي متكامل لمحل توصيل طلبات "العيدابي اكسبرس" مبني بـ React + TypeScript + Vite مع Firebase.

## المميزات

### قسم الشحنات والتخزين
- ✅ إدارة الشحنات (إضافة، تعديل، حذف، تتبع)
- ✅ أرقام تتبع فريدة لكل شحنة
- ✅ تحديث حالات الشحنات
- ✅ إدارة المستودع والمخزون
- ✅ تنبيهات المخزون المنخفض
- ✅ الحسابات المالية (إيرادات ومصروفات)
- ✅ التقارير والإحصائيات

### قسم توصيل الطلبات
- ✅ إدارة طلبات التوصيل
- ✅ إدارة المطاعم والتموينات
- ✅ إدارة السائقين
- ✅ حساب العمولات تلقائياً
- ✅ الحسابات المالية
- ✅ تقارير الأداء للمطاعم والسائقين

## التقنيات المستخدمة

- **React 18** - مكتبة واجهة المستخدم
- **TypeScript** - للأمان في الأنواع
- **Vite** - أداة البناء السريعة
- **Tailwind CSS** - للتصميم
- **Firebase Firestore** - قاعدة البيانات
- **React Router** - للتنقل
- **Lucide React** - للأيقونات
- **date-fns** - لمعالجة التواريخ

## التثبيت والتشغيل

### 1. تثبيت المتطلبات

\`\`\`bash
npm install
\`\`\`

### 2. إعداد Firebase

1. اذهب إلى [Firebase Console](https://console.firebase.google.com/)
2. أنشئ مشروع جديد
3. فعّل Firestore Database
4. احصل على إعدادات المشروع

### 3. إعداد متغيرات البيئة

أنشئ ملف \`.env\` في المجلد الرئيسي:

\`\`\`env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
\`\`\`

### 4. تشغيل التطبيق محلياً

\`\`\`bash
npm run dev
\`\`\`

### 5. البناء للإنتاج

\`\`\`bash
npm run build
\`\`\`

## النشر على Firebase Hosting

### 1. تثبيت Firebase CLI

\`\`\`bash
npm install -g firebase-tools
\`\`\`

### 2. تسجيل الدخول

\`\`\`bash
firebase login
\`\`\`

### 3. تهيئة المشروع

\`\`\`bash
firebase init
\`\`\`

اختر:
- Hosting
- Firestore

### 4. البناء والنشر

\`\`\`bash
npm run build
firebase deploy
\`\`\`

## هيكل المشروع

\`\`\`
src/
├── components/          # المكونات المشتركة
│   └── common/
├── config/              # إعدادات Firebase
├── contexts/            # React Context
├── layouts/             # تخطيطات الصفحات
├── pages/               # الصفحات
│   ├── shipping/        # صفحات قسم الشحنات
│   └── delivery/        # صفحات قسم التوصيل
├── services/            # خدمات Firebase
├── types/               # أنواع TypeScript
├── App.tsx
├── main.tsx
└── index.css
\`\`\`

## الترخيص

هذا المشروع مرخص لـ العيدابي اكسبرس.

---

**تم التطوير بواسطة**: GitHub Copilot
