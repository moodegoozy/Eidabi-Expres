import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { Truck, Loader2, CheckCircle, UserPlus, Shield, Users, Car } from 'lucide-react';

interface SetupUser {
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'employee' | 'driver';
  phone?: string;
}

const SetupPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [createdUsers, setCreatedUsers] = useState<string[]>([]);

  // بيانات المستخدمين الافتراضيين
  const [adminData, setAdminData] = useState<SetupUser>({
    email: '',
    password: '',
    name: 'المدير',
    role: 'admin'
  });

  const [employeeData, setEmployeeData] = useState<SetupUser>({
    email: '',
    password: '',
    name: 'الموظف',
    role: 'employee'
  });

  const [driverData, setDriverData] = useState<SetupUser>({
    email: '',
    password: '',
    name: 'المندوب',
    role: 'driver',
    phone: ''
  });

  // إنشاء مستخدم واحد
  const createUser = async (userData: SetupUser): Promise<string> => {
    // إنشاء المستخدم في Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      userData.email,
      userData.password
    );

    const uid = userCredential.user.uid;

    // إضافة بيانات المستخدم في Firestore
    await setDoc(doc(db, 'users', uid), {
      email: userData.email,
      name: userData.name,
      role: userData.role,
      phone: userData.phone || '',
      isActive: true,
      createdAt: Timestamp.now()
    });

    // إذا كان سائق، أضفه لجدول السائقين
    if (userData.role === 'driver') {
      await setDoc(doc(db, 'drivers', uid), {
        name: userData.name,
        phone: userData.phone || '',
        vehicleType: 'سيارة',
        vehicleNumber: '',
        isAvailable: true,
        isActive: true,
        createdAt: Timestamp.now()
      });

      // تحديث driverId في المستخدم
      await setDoc(doc(db, 'users', uid), {
        driverId: uid
      }, { merge: true });
    }

    return userData.name;
  };

  // إنشاء جميع المستخدمين
  const handleSetup = async () => {
    setLoading(true);
    setError(null);
    const created: string[] = [];

    try {
      // إنشاء المدير
      if (adminData.email && adminData.password) {
        const name = await createUser(adminData);
        created.push(`المدير: ${name}`);
      }

      // إنشاء الموظف (اختياري)
      if (employeeData.email && employeeData.password) {
        const name = await createUser(employeeData);
        created.push(`الموظف: ${name}`);
      }

      // إنشاء المندوب (اختياري)
      if (driverData.email && driverData.password) {
        const name = await createUser(driverData);
        created.push(`المندوب: ${name}`);
      }

      setCreatedUsers(created);
      setSuccess(true);

      // تسجيل الخروج لإجبار المستخدم على تسجيل الدخول
      await auth.signOut();

    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'حدث خطأ';
      
      if (errorMessage.includes('email-already-in-use')) {
        setError('البريد الإلكتروني مستخدم مسبقاً');
      } else if (errorMessage.includes('weak-password')) {
        setError('كلمة المرور ضعيفة (6 أحرف على الأقل)');
      } else if (errorMessage.includes('invalid-email')) {
        setError('البريد الإلكتروني غير صالح');
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  // نجاح الإعداد
  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-900 via-emerald-900 to-green-900 p-4" dir="rtl">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 max-w-md w-full text-center border border-white/20">
          <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">تم الإعداد بنجاح!</h1>
          <div className="bg-white/10 rounded-xl p-4 mb-6 text-right">
            <p className="text-green-200 text-sm mb-2">تم إنشاء المستخدمين:</p>
            {createdUsers.map((user, i) => (
              <p key={i} className="text-white">✓ {user}</p>
            ))}
          </div>
          <a
            href="/login"
            className="inline-block w-full bg-green-500 text-white font-bold py-3 px-6 rounded-xl hover:bg-green-600 transition-colors"
          >
            الذهاب لتسجيل الدخول
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4" dir="rtl">
      {/* خلفية */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"></div>
      </div>

      <div className="relative max-w-2xl mx-auto py-8">
        {/* الهيدر */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl shadow-2xl mb-4">
            <Truck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">إعداد النظام</h1>
          <p className="text-gray-400">أنشئ حسابات المستخدمين للبدء</p>
        </div>

        {/* خطوات الإعداد */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                step >= s ? 'bg-orange-500 text-white' : 'bg-white/10 text-gray-400'
              }`}>
                {s}
              </div>
              {s < 3 && <div className={`w-12 h-1 rounded ${step > s ? 'bg-orange-500' : 'bg-white/10'}`}></div>}
            </div>
          ))}
        </div>

        {/* النموذج */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 mb-6">
              <p className="text-red-200 text-center text-sm">{error}</p>
            </div>
          )}

          {/* الخطوة 1: المدير */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                  <Shield className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">حساب المدير</h2>
                  <p className="text-gray-400 text-sm">صلاحيات كاملة للنظام</p>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">الاسم</label>
                <input
                  type="text"
                  value={adminData.name}
                  onChange={(e) => setAdminData({...adminData, name: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="اسم المدير"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">البريد الإلكتروني *</label>
                <input
                  type="email"
                  value={adminData.email}
                  onChange={(e) => setAdminData({...adminData, email: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="admin@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">كلمة المرور *</label>
                <input
                  type="password"
                  value={adminData.password}
                  onChange={(e) => setAdminData({...adminData, password: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="6 أحرف على الأقل"
                  required
                />
              </div>

              <button
                onClick={() => setStep(2)}
                disabled={!adminData.email || !adminData.password}
                className="w-full bg-orange-500 text-white font-bold py-3 rounded-xl hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
              >
                التالي
              </button>
            </div>
          )}

          {/* الخطوة 2: الموظف */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">حساب الموظف (اختياري)</h2>
                  <p className="text-gray-400 text-sm">إدارة الطلبات والمناديب</p>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">الاسم</label>
                <input
                  type="text"
                  value={employeeData.name}
                  onChange={(e) => setEmployeeData({...employeeData, name: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="اسم الموظف"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={employeeData.email}
                  onChange={(e) => setEmployeeData({...employeeData, email: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="employee@example.com"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">كلمة المرور</label>
                <input
                  type="password"
                  value={employeeData.password}
                  onChange={(e) => setEmployeeData({...employeeData, password: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="6 أحرف على الأقل"
                />
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 bg-white/10 text-white font-bold py-3 rounded-xl hover:bg-white/20"
                >
                  السابق
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="flex-1 bg-orange-500 text-white font-bold py-3 rounded-xl hover:bg-orange-600"
                >
                  التالي
                </button>
              </div>
            </div>
          )}

          {/* الخطوة 3: المندوب */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                  <Car className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">حساب المندوب (اختياري)</h2>
                  <p className="text-gray-400 text-sm">عرض وتحديث الطلبات الموكلة</p>
                </div>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">الاسم</label>
                <input
                  type="text"
                  value={driverData.name}
                  onChange={(e) => setDriverData({...driverData, name: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="اسم المندوب"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">رقم الجوال</label>
                <input
                  type="tel"
                  value={driverData.phone}
                  onChange={(e) => setDriverData({...driverData, phone: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="05xxxxxxxx"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">البريد الإلكتروني</label>
                <input
                  type="email"
                  value={driverData.email}
                  onChange={(e) => setDriverData({...driverData, email: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="driver@example.com"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">كلمة المرور</label>
                <input
                  type="password"
                  value={driverData.password}
                  onChange={(e) => setDriverData({...driverData, password: e.target.value})}
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white"
                  placeholder="6 أحرف على الأقل"
                />
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-white/10 text-white font-bold py-3 rounded-xl hover:bg-white/20"
                >
                  السابق
                </button>
                <button
                  onClick={handleSetup}
                  disabled={loading}
                  className="flex-1 bg-green-500 text-white font-bold py-3 rounded-xl hover:bg-green-600 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      جاري الإنشاء...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      إنشاء الحسابات
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          يمكنك إضافة المزيد من المستخدمين لاحقاً من إعدادات النظام
        </p>
      </div>
    </div>
  );
};

export default SetupPage;
