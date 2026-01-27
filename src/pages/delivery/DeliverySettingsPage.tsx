import React, { useState } from 'react';
import { Save, Settings, Truck, DollarSign, Clock, Bell, Info, Sparkles, Shield, Zap } from 'lucide-react';
import AlertDialog from '../../components/common/AlertDialog';
import { useDialog } from '../../hooks/useDialog';

const DeliverySettingsPage: React.FC = () => {
  const [saving, setSaving] = useState(false);
  const { alertState, showAlert, hideAlert } = useDialog();
  
  const handleSave = async () => {
    setSaving(true);
    // Simulate saving
    setTimeout(() => {
      setSaving(false);
      showAlert({ message: 'تم حفظ الإعدادات بنجاح!', type: 'success' });
    }, 1500);
  };

  return (
    <div className="space-y-8">
      {/* Header فخم */}
      <div className="relative bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-6 shadow-xl">
        {/* خلفية زخرفية */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white rounded-full blur-3xl"></div>
          <div className="absolute -bottom-4 -left-4 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute top-1/3 left-1/3 w-24 h-24 bg-white rounded-full blur-2xl"></div>
        </div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
              <Settings className="w-10 h-10 text-white animate-spin" style={{ animationDuration: '8s' }} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-white mb-2">إعدادات التوصيل</h1>
              <p className="text-purple-100 text-lg">تخصيص وتكوين نظام التوصيل والطلبات</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white/20 backdrop-blur-sm rounded-xl text-white font-bold text-sm border border-white/30">
              <Sparkles className="w-4 h-4 inline mr-1" />
              إعدادات متقدمة
            </div>
          </div>
        </div>
      </div>

      {/* إعدادات التوصيل */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500"></div>
        
        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Truck className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900">إعدادات التوصيل</h2>
              <p className="text-gray-600 font-medium">تحديد رسوم التوصيل والحد الأدنى للطلبات</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">
                رسوم التوصيل الأساسية (ر.س)
              </label>
              <div className="relative">
                <input
                  type="number"
                  defaultValue={10}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 font-bold text-lg"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-600 font-bold">ر.س</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">
                رسوم الكيلومتر الإضافي (ر.س)
              </label>
              <div className="relative">
                <input
                  type="number"
                  defaultValue={2}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 font-bold text-lg"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-600 font-bold">ر.س</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">
                الحد الأدنى للطلب (ر.س)
              </label>
              <div className="relative">
                <input
                  type="number"
                  defaultValue={20}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 font-bold text-lg"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-600 font-bold">ر.س</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* إعدادات عمولة المندوبين */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-red-500"></div>
        
        <div className="p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900">عمولة المندوبين</h2>
              <p className="text-gray-600 font-medium">نسبة العمولة التي يحصل عليها المندوب من رسوم التوصيل</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="block text-sm font-bold text-gray-700">
                نسبة العمولة الافتراضية للمندوبين الجدد (%)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  defaultValue={15}
                  className="w-full px-4 py-3 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all duration-300 font-bold text-lg"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-600 font-bold text-lg">%</span>
              </div>
              <p className="text-xs text-amber-700 font-medium bg-amber-50 border border-amber-200 rounded-lg p-3">
                تُطبق تلقائياً عند إضافة مندوب جديد
              </p>
            </div>
            
            <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 border-2 border-orange-200/50 rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Info className="w-6 h-6 text-orange-600" />
                </div>
                <div className="space-y-3">
                  <h4 className="font-black text-orange-800 text-lg">ملاحظات مهمة:</h4>
                  <ul className="space-y-2 text-sm text-orange-700 font-medium">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                      يمكنك تعديل عمولة كل مندوب بشكل منفصل من صفحة إدارة السائقين
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                      العمولة تُحسب تلقائياً من رسوم التوصيل عند إتمام كل طلب
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-2 flex-shrink-0"></div>
                      يمكن تتبع عمولات المندوبين من صفحة الحسابات المالية
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* أوقات العمل */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"></div>
        
        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Clock className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900">أوقات العمل</h2>
              <p className="text-gray-600 font-medium">تحديد ساعات عمل خدمة التوصيل</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">
                وقت بداية العمل
              </label>
              <input
                type="time"
                defaultValue="08:00"
                className="w-full px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-300 font-bold text-lg"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">
                وقت نهاية العمل
              </label>
              <input
                type="time"
                defaultValue="23:00"
                className="w-full px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-300 font-bold text-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* إعدادات الإشعارات */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500"></div>
        
        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Bell className="w-8 h-8 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900">إعدادات الإشعارات</h2>
              <p className="text-gray-600 font-medium">تخصيص تنبيهات النظام والعملاء</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { title: 'إشعار عند استلام طلب جديد', desc: 'تنبيه فوري للمدير عند وصول طلب', checked: true, color: 'emerald' },
              { title: 'إشعار عند تحديث حالة الطلب', desc: 'تتبع تغييرات حالة الطلبات', checked: true, color: 'blue' },
              { title: 'إشعار عند توصيل الطلب', desc: 'تأكيد التوصيل والدفع', checked: true, color: 'amber' },
              { title: 'إشعار للعميل عبر SMS', desc: 'رسائل نصية للعملاء (خدمة مدفوعة)', checked: false, color: 'purple' }
            ].map((notification, index) => (
              <label key={index} className={`group/item relative flex items-start gap-4 p-6 bg-gradient-to-r from-${notification.color}-50 to-${notification.color}-50 border-2 border-${notification.color}-200/50 rounded-2xl cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105`}>
                <div className="relative flex-shrink-0">
                  <input 
                    type="checkbox" 
                    defaultChecked={notification.checked} 
                    className={`w-6 h-6 text-${notification.color}-600 rounded-lg focus:ring-2 focus:ring-${notification.color}-500`}
                  />
                  <div className={`absolute -inset-1 bg-${notification.color}-200 rounded-lg opacity-0 group-hover/item:opacity-30 transition-opacity`}></div>
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-gray-900 text-lg mb-1">{notification.title}</h4>
                  <p className="text-sm text-gray-600 font-medium">{notification.desc}</p>
                </div>
                <div className={`w-3 h-3 bg-${notification.color}-500 rounded-full opacity-50 group-hover/item:opacity-100 transition-opacity`}></div>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* بيانات القسم */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-pink-500 to-fuchsia-500"></div>
        
        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-rose-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-900">بيانات القسم</h2>
              <p className="text-gray-600 font-medium">معلومات الخدمة والتواصل</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">اسم الخدمة</label>
              <input
                type="text"
                defaultValue="نهج ستار - توصيل الطلبات"
                className="w-full px-4 py-3 bg-gradient-to-r from-rose-50 to-pink-50 border-2 border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all duration-300 font-bold"
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-bold text-gray-700">رقم هاتف الدعم</label>
              <input
                type="tel"
                defaultValue="0500000000"
                className="w-full px-4 py-3 bg-gradient-to-r from-rose-50 to-pink-50 border-2 border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all duration-300 font-mono font-bold"
              />
            </div>
            <div className="md:col-span-2 space-y-3">
              <label className="block text-sm font-bold text-gray-700">منطقة التغطية</label>
              <textarea
                defaultValue="جازان والمناطق المجاورة"
                className="w-full px-4 py-3 bg-gradient-to-r from-rose-50 to-pink-50 border-2 border-rose-200 rounded-xl focus:ring-2 focus:ring-rose-500 focus:border-rose-500 outline-none transition-all duration-300 font-bold resize-none"
                rows={3}
              />
            </div>
          </div>
        </div>
      </div>

      {/* زر الحفظ الفخم */}
      <div className="flex justify-center">
        <button 
          onClick={handleSave}
          disabled={saving}
          className="group relative px-12 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/40 transition-all duration-500 hover:scale-105 disabled:opacity-50"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
          <div className="relative flex items-center gap-3">
            {saving ? (
              <>
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                جاري الحفظ...
              </>
            ) : (
              <>
                <Save className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
                حفظ جميع الإعدادات
                <Zap className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </>
            )}
          </div>
        </button>
      </div>

      {/* نافذة التنبيه */}
      <AlertDialog
        isOpen={alertState.isOpen}
        onClose={hideAlert}
        title={alertState.title}
        message={alertState.message}
        type={alertState.type}
        confirmText={alertState.confirmText}
      />
    </div>
  );
};

export default DeliverySettingsPage;
