import React, { useState } from 'react';
import { Save, Settings, DollarSign, Bell, Building2, Sparkles, Shield, Loader2 } from 'lucide-react';
import AlertDialog from '../../components/common/AlertDialog';
import { useDialog } from '../../hooks/useDialog';

const ShippingSettingsPage: React.FC = () => {
  const [saving, setSaving] = useState(false);
  const { alertState, showAlert, hideAlert } = useDialog();
  
  const handleSave = async () => {
    setSaving(true);
    // Simulate saving
    setTimeout(() => {
      setSaving(false);
      showAlert({ message: '✅ تم حفظ الإعدادات بنجاح!', type: 'success' });
    }, 1500);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header فخم جداً */}
      <div className="relative bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 rounded-3xl p-8 shadow-2xl overflow-hidden">
        {/* خلفية زخرفية متحركة */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-8 -left-8 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/3 left-1/2 w-32 h-32 bg-white rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        </div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center shadow-2xl border border-white/30">
              <Settings className="w-12 h-12 text-white animate-spin" style={{ animationDuration: '10s' }} />
            </div>
            <div>
              <h1 className="text-5xl font-black text-white mb-3 drop-shadow-lg">إعدادات الشحنات</h1>
              <p className="text-blue-100 text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                تخصيص وتكوين نظام الشحن والتخزين
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-6 py-3 bg-white/20 backdrop-blur-xl rounded-2xl text-white font-black text-lg border-2 border-white/40 shadow-xl">
              <Shield className="w-5 h-5 inline mr-2" />
              آمن ومحمي
            </div>
          </div>
        </div>
      </div>

      {/* إعدادات التسعير */}
      <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500"></div>
        
        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-gray-900">إعدادات التسعير</h2>
              <p className="text-gray-500 font-bold">تحديد الأسعار ورسوم الشحن</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group">
              <label className="block text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                💰 سعر الكيلو الأساسي (ر.س)
              </label>
              <input
                type="number"
                defaultValue={10}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-500/30 focus:border-green-500 outline-none font-bold text-lg transition-all duration-300 group-hover:shadow-lg"
              />
            </div>
            <div className="group">
              <label className="block text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                🏙️ رسوم التوصيل داخل المدينة (ر.س)
              </label>
              <input
                type="number"
                defaultValue={15}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 outline-none font-bold text-lg transition-all duration-300 group-hover:shadow-lg"
              />
            </div>
            <div className="group">
              <label className="block text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                🌍 رسوم التوصيل خارج المدينة (ر.س)
              </label>
              <input
                type="number"
                defaultValue={30}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-500/30 focus:border-purple-500 outline-none font-bold text-lg transition-all duration-300 group-hover:shadow-lg"
              />
            </div>
            <div className="group">
              <label className="block text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                📦 رسوم التخزين اليومية (ر.س)
              </label>
              <input
                type="number"
                defaultValue={5}
                className="w-full px-4 py-3.5 bg-gradient-to-r from-orange-50 to-amber-50 border-2 border-orange-200 rounded-xl focus:ring-4 focus:ring-orange-500/30 focus:border-orange-500 outline-none font-bold text-lg transition-all duration-300 group-hover:shadow-lg"
              />
            </div>
          </div>
        </div>
      </div>

      {/* إعدادات الإشعارات */}
      <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500"></div>
        
        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Bell className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-gray-900">إعدادات الإشعارات</h2>
              <p className="text-gray-500 font-bold">تفعيل وتخصيص التنبيهات</p>
            </div>
          </div>
          
          <div className="space-y-5">
            <label className="group flex items-center gap-4 p-5 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl cursor-pointer hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-blue-200">
              <input type="checkbox" defaultChecked className="w-6 h-6 text-blue-600 rounded-lg focus:ring-2 focus:ring-blue-500" />
              <div className="flex-1">
                <span className="font-black text-gray-900 text-lg block">🚚 إشعار عند استلام شحنة جديدة</span>
                <span className="text-sm text-gray-500 font-bold">سيتم إرسال إشعار فوري عند تسجيل شحنة جديدة</span>
              </div>
            </label>
            <label className="group flex items-center gap-4 p-5 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl cursor-pointer hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-green-200">
              <input type="checkbox" defaultChecked className="w-6 h-6 text-green-600 rounded-lg focus:ring-2 focus:ring-green-500" />
              <div className="flex-1">
                <span className="font-black text-gray-900 text-lg block">✅ إشعار عند تسليم الشحنة</span>
                <span className="text-sm text-gray-500 font-bold">تنبيه عند إتمام عملية التسليم بنجاح</span>
              </div>
            </label>
            <label className="group flex items-center gap-4 p-5 bg-gradient-to-r from-red-50 to-rose-50 rounded-2xl cursor-pointer hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-red-200">
              <input type="checkbox" defaultChecked className="w-6 h-6 text-red-600 rounded-lg focus:ring-2 focus:ring-red-500" />
              <div className="flex-1">
                <span className="font-black text-gray-900 text-lg block">⚠️ إشعار عند انخفاض المخزون</span>
                <span className="text-sm text-gray-500 font-bold">تنبيه تلقائي عند وصول المنتجات للحد الأدنى</span>
              </div>
            </label>
            <label className="group flex items-center gap-4 p-5 bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl cursor-pointer hover:shadow-lg transition-all duration-300 border-2 border-transparent hover:border-purple-200">
              <input type="checkbox" className="w-6 h-6 text-purple-600 rounded-lg focus:ring-2 focus:ring-purple-500" />
              <div className="flex-1">
                <span className="font-black text-gray-900 text-lg block">📊 إشعار يومي بالتقرير</span>
                <span className="text-sm text-gray-500 font-bold">ملخص يومي بجميع العمليات والإحصائيات</span>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* بيانات الشركة */}
      <div className="relative bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
        
        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-black text-gray-900">بيانات الشركة</h2>
              <p className="text-gray-500 font-bold">معلومات الشركة والتواصل</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group">
              <label className="block text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                🏢 اسم الشركة
              </label>
              <input
                type="text"
                defaultValue="نهج ستار"
                className="w-full px-4 py-3.5 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl focus:ring-4 focus:ring-indigo-500/30 focus:border-indigo-500 outline-none font-bold text-lg transition-all duration-300 group-hover:shadow-lg"
              />
            </div>
            <div className="group">
              <label className="block text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                📞 رقم الهاتف
              </label>
              <input
                type="tel"
                defaultValue="0500000000"
                className="w-full px-4 py-3.5 bg-gradient-to-r from-green-50 to-teal-50 border-2 border-green-200 rounded-xl focus:ring-4 focus:ring-green-500/30 focus:border-green-500 outline-none font-bold text-lg font-mono transition-all duration-300 group-hover:shadow-lg"
              />
            </div>
            <div className="md:col-span-2 group">
              <label className="block text-sm font-black text-gray-800 mb-2 flex items-center gap-2">
                📍 العنوان
              </label>
              <textarea
                defaultValue="المملكة العربية السعودية - جازان"
                className="w-full px-4 py-3.5 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-xl focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 outline-none font-bold text-lg resize-none transition-all duration-300 group-hover:shadow-lg"
                rows={3}
              />
            </div>
          </div>
        </div>
      </div>

      {/* زر الحفظ الفخم */}
      <div className="flex justify-end gap-4">
        <button 
          onClick={handleSave}
          disabled={saving}
          className="group relative flex items-center gap-3 px-12 py-5 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white rounded-2xl font-black text-xl shadow-2xl shadow-green-500/50 transition-all duration-500 hover:scale-105 hover:shadow-green-500/70 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          {saving ? (
            <>
              <Loader2 size={28} className="relative z-10 animate-spin" />
              <span className="relative z-10">جاري الحفظ...</span>
            </>
          ) : (
            <>
              <Save size={28} className="relative z-10 transition-transform duration-500 group-hover:scale-110" />
              <span className="relative z-10">حفظ جميع الإعدادات</span>
            </>
          )}
          <div className="absolute top-0 left-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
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

export default ShippingSettingsPage;
