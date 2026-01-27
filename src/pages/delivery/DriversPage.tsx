import React, { useState } from 'react';
import { Plus, Edit, Trash2, Truck, Phone, User, Star, Award, MapPin, Clock } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Driver } from '../../types';
import { driversService } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlertDialog from '../../components/common/AlertDialog';
import { useDialog } from '../../hooks/useDialog';

const DriversPage: React.FC = () => {
  const { drivers, refreshDrivers } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(false);
  const { alertState, showAlert, hideAlert, confirmState, showConfirm, hideConfirm, handleConfirm } = useDialog();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    vehicleType: 'دراجة نارية',
    vehicleNumber: '',
    commissionRate: 15,
    isAvailable: true,
    isActive: true
  });

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      vehicleType: 'دراجة نارية',
      vehicleNumber: '',
      commissionRate: 15,
      isAvailable: true,
      isActive: true
    });
    setSelectedDriver(null);
  };

  const handleOpenModal = (driver?: Driver) => {
    if (driver) {
      setSelectedDriver(driver);
      setFormData({
        name: driver.name,
        phone: driver.phone,
        vehicleType: driver.vehicleType,
        vehicleNumber: driver.vehicleNumber,
        commissionRate: driver.commissionRate || 15,
        isAvailable: driver.isAvailable,
        isActive: driver.isActive
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (selectedDriver) {
        await driversService.update(selectedDriver.id, formData);
      } else {
        await driversService.create({
          ...formData,
          createdAt: new Date()
        });
      }
      await refreshDrivers();
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error saving driver:', error);
      showAlert({ message: 'حدث خطأ أثناء الحفظ', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    showConfirm(
      {
        title: 'تأكيد الحذف',
        message: 'هل أنت متأكد من الحذف؟\n\nلا يمكن التراجع عن هذا الإجراء.',
        confirmText: 'حذف',
        cancelText: 'إلغاء',
        type: 'danger'
      },
      async () => {
        try {
          await driversService.delete(id);
          await refreshDrivers();
        } catch (error) {
          console.error('Error deleting driver:', error);
          showAlert({ message: 'حدث خطأ أثناء الحذف', type: 'error' });
        }
      }
    );
  };

  const handleToggleAvailable = async (id: string, isAvailable: boolean) => {
    try {
      await driversService.update(id, { isAvailable: !isAvailable });
      await refreshDrivers();
    } catch (error) {
      console.error('Error updating driver:', error);
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await driversService.update(id, { isActive: !isActive });
      await refreshDrivers();
    } catch (error) {
      console.error('Error updating driver:', error);
    }
  };

  const activeDrivers = drivers.filter(d => d.isActive);
  const availableDrivers = drivers.filter(d => d.isActive && d.isAvailable);

  const vehicleTypes = ['دراجة نارية', 'سيارة', 'دراجة هوائية', 'سكوتر'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 rounded-2xl p-6 shadow-xl">
        {/* خلفية زخرفية */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-4 -right-4 w-32 h-32 bg-white rounded-full blur-3xl"></div>
          <div className="absolute -bottom-8 -left-8 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-white rounded-full blur-3xl opacity-5"></div>
        </div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-lg">
              <Truck className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-white mb-2">إدارة السائقين</h1>
              <p className="text-emerald-100 text-lg">إدارة شاملة لفريق التوصيل والمندوبين</p>
            </div>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="group relative flex items-center gap-3 px-8 py-4 bg-white/20 backdrop-blur-sm text-white rounded-2xl hover:bg-white/30 transition-all duration-300 hover:scale-105 shadow-xl"
          >
            <Plus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
            <span className="text-lg font-bold">إضافة سائق جديد</span>
          </button>
        </div>
      </div>

      {/* إحصائيات فخمة */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'إجمالي السائقين', value: drivers.length, icon: User, color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-50', textColor: 'text-blue-600' },
          { title: 'سائقين نشطين', value: activeDrivers.length, icon: Award, color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-50', textColor: 'text-emerald-600' },
          { title: 'متاحين الآن', value: availableDrivers.length, icon: Clock, color: 'from-orange-500 to-amber-600', bg: 'bg-orange-50', textColor: 'text-orange-600' }
        ].map((stat, index) => (
          <div key={index} className="group relative bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
            <div className="p-6">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 ${stat.bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <stat.icon className={`w-7 h-7 ${stat.textColor}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-600 text-sm font-medium truncate">{stat.title}</p>
                  <p className={`text-3xl font-bold ${stat.textColor}`}>
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* قائمة السائقين الفخمة */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
            فريق السائقين
          </h2>
          <p className="text-gray-500">إجمالي {drivers.length} سائق</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {drivers.length === 0 ? (
            <div className="col-span-full">
              <div className="relative overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-12 text-center border-2 border-dashed border-gray-300">
                <div className="absolute inset-0 bg-gradient-to-br from-gray-100/50 to-transparent"></div>
                <div className="relative">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Truck size={48} className="text-gray-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-700 mb-2">لا يوجد سائقين</h3>
                  <p className="text-gray-500 mb-6">ابدأ بإضافة أول سائق لفريقك</p>
                  <button
                    onClick={() => handleOpenModal()}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-lg"
                  >
                    <Plus size={20} />
                    إضافة سائق جديد
                  </button>
                </div>
              </div>
            </div>
          ) : (
            drivers.map((driver) => (
              <div
                key={driver.id}
                className={`group relative bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 ${
                  !driver.isActive ? 'opacity-75 grayscale' : ''
                }`}
              >
                {/* Status Indicator */}
                <div className={`absolute top-3 left-3 w-3 h-3 rounded-full ${
                  driver.isAvailable && driver.isActive ? 'bg-emerald-500' : 'bg-gray-400'
                }`}></div>

                <div className="p-5">
                  {/* Avatar & Info */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        driver.isAvailable && driver.isActive
                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        <User size={24} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg font-bold text-gray-900 truncate">{driver.name}</h3>
                        <div className="flex items-center gap-1 text-gray-600">
                          <Phone size={12} />
                          <span className="text-sm">{driver.phone}</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Action Buttons */}
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={() => handleOpenModal(driver)}
                        className="w-8 h-8 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(driver.id)}
                        className="w-8 h-8 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg flex items-center justify-center"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Vehicle Info */}
                  <div className="flex items-center gap-2 mb-3 p-3 bg-gray-50 rounded-xl">
                    <Truck className="w-5 h-5 text-gray-600 flex-shrink-0" />
                    <span className="font-medium text-gray-800 truncate">{driver.vehicleType}</span>
                  </div>

                  {/* Commission Rate */}
                  <div className="flex items-center gap-2 mb-4 p-3 bg-amber-50 rounded-xl border border-amber-200">
                    <Award className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    <span className="text-sm text-amber-700">نسبة العمولة</span>
                    <span className="text-xl font-bold text-amber-600 mr-auto">{driver.commissionRate || 0}%</span>
                  </div>

                  {/* Status Toggles */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleToggleAvailable(driver.id, driver.isAvailable)}
                      disabled={!driver.isActive}
                      className={`py-2 px-3 rounded-lg text-sm font-bold transition-all ${
                        driver.isAvailable && driver.isActive
                          ? 'bg-emerald-500 text-white'
                          : 'bg-gray-100 text-gray-600'
                      } ${!driver.isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {driver.isAvailable ? 'متاح' : 'مشغول'}
                    </button>
                    <button
                      onClick={() => handleToggleActive(driver.id, driver.isActive)}
                      className={`py-2 px-3 rounded-lg text-sm font-bold transition-all ${
                        driver.isActive
                          ? 'bg-blue-500 text-white'
                          : 'bg-red-500 text-white'
                      }`}
                    >
                      {driver.isActive ? 'نشط' : 'غير نشط'}
                    </button>
                  </div>
                </div>

                {/* Shine Effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transform -skew-x-12 transition-all duration-700 group-hover:translate-x-full"></div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* نموذج فخم للإضافة/التعديل */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={selectedDriver ? 'تعديل بيانات السائق' : 'إضافة سائق جديد'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header مع أيقونة */}
          <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200/50">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {selectedDriver ? 'تحديث بيانات السائق' : 'إضافة سائق إلى الفريق'}
              </h3>
              <p className="text-emerald-600 font-medium">املأ البيانات المطلوبة بعناية</p>
            </div>
          </div>

          {/* بيانات شخصية */}
          <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
            <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              البيانات الشخصية
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">اسم السائق</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-300 font-medium"
                  placeholder="أدخل الاسم الكامل"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">رقم الجوال</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all duration-300 font-medium"
                  placeholder="05xxxxxxxx"
                />
              </div>
            </div>
          </div>

          {/* بيانات المركبة */}
          <div className="bg-blue-50 rounded-2xl p-6 space-y-4">
            <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-blue-500 rounded-lg flex items-center justify-center">
                <Truck className="w-4 h-4 text-white" />
              </div>
              بيانات المركبة
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">نوع المركبة</label>
                <select
                  value={formData.vehicleType}
                  onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 font-medium"
                >
                  {vehicleTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">رقم اللوحة</label>
                <input
                  type="text"
                  value={formData.vehicleNumber}
                  onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all duration-300 font-medium font-mono"
                  placeholder="ABC-1234"
                />
              </div>
            </div>
          </div>

          {/* العمولة */}
          <div className="bg-amber-50 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-amber-500 rounded-lg flex items-center justify-center">
                <Award className="w-4 h-4 text-white" />
              </div>
              نسبة العمولة
            </h4>
            
            <div className="space-y-3">
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={formData.commissionRate}
                  onChange={(e) => setFormData({ ...formData, commissionRate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all duration-300 font-bold text-lg"
                  placeholder="15"
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-600 font-bold text-lg">%</span>
              </div>
              <div className="bg-amber-100 border border-amber-200 rounded-lg p-3">
                <p className="text-sm text-amber-800 font-medium">
                  💡 نسبة العمولة من رسوم التوصيل التي يحصل عليها المندوب لكل طلب
                </p>
              </div>
            </div>
          </div>

          {/* الحالة */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
              <div className="w-6 h-6 bg-gray-500 rounded-lg flex items-center justify-center">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              حالة السائق
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="group relative flex items-center gap-3 p-4 bg-white rounded-xl border-2 border-gray-200 cursor-pointer hover:border-emerald-300 transition-all duration-300">
                <input
                  type="checkbox"
                  checked={formData.isAvailable}
                  onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                  className="w-5 h-5 text-emerald-600 rounded-lg"
                />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                    <Clock className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <span className="font-bold text-gray-900">متاح للتوصيل</span>
                    <p className="text-xs text-gray-500">يمكن تكليفه بطلبات جديدة</p>
                  </div>
                </div>
              </label>
              
              <label className="group relative flex items-center gap-3 p-4 bg-white rounded-xl border-2 border-gray-200 cursor-pointer hover:border-blue-300 transition-all duration-300">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-5 h-5 text-blue-600 rounded-lg"
                />
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <span className="font-bold text-gray-900">حساب نشط</span>
                    <p className="text-xs text-gray-500">يظهر في قائمة السائقين</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* الأزرار */}
          <div className="flex justify-end gap-4 pt-6 border-t-2 border-gray-100">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              className="px-8 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-all duration-300 font-bold hover:scale-105"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl hover:from-emerald-700 hover:to-teal-700 transition-all duration-300 disabled:opacity-50 font-bold shadow-lg hover:shadow-xl hover:scale-105"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  جاري الحفظ...
                </div>
              ) : (
                selectedDriver ? 'تحديث البيانات' : 'إضافة السائق'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* نوافذ التأكيد والتنبيه */}
      <ConfirmDialog
        isOpen={confirmState.isOpen}
        onClose={hideConfirm}
        onConfirm={handleConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        type={confirmState.type}
      />
      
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

export default DriversPage;
