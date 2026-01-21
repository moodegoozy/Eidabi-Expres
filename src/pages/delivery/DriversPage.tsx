import React, { useState } from 'react';
import { Plus, Edit, Trash2, Truck, Phone, User } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Driver } from '../../types';
import { driversService } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';

const DriversPage: React.FC = () => {
  const { drivers, refreshDrivers } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    vehicleType: 'دراجة نارية',
    vehicleNumber: '',
    isAvailable: true,
    isActive: true
  });

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      vehicleType: 'دراجة نارية',
      vehicleNumber: '',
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
      alert('حدث خطأ أثناء الحفظ');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;

    try {
      await driversService.delete(id);
      await refreshDrivers();
    } catch (error) {
      console.error('Error deleting driver:', error);
    }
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">إدارة السائقين</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={20} />
          <span>إضافة سائق</span>
        </button>
      </div>

      {/* إحصائيات */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
          <p className="text-3xl font-bold text-gray-900">{drivers.length}</p>
          <p className="text-sm text-gray-500">إجمالي السائقين</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
          <p className="text-3xl font-bold text-green-600">{activeDrivers.length}</p>
          <p className="text-sm text-gray-500">سائقين نشطين</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border p-4 text-center">
          <p className="text-3xl font-bold text-blue-600">{availableDrivers.length}</p>
          <p className="text-sm text-gray-500">متاحين الآن</p>
        </div>
      </div>

      {/* قائمة السائقين */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {drivers.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            <Truck size={48} className="mx-auto mb-4 opacity-50" />
            <p>لا يوجد سائقين</p>
          </div>
        ) : (
          drivers.map((driver) => (
            <div
              key={driver.id}
              className={`bg-white rounded-xl shadow-sm border p-4 ${
                !driver.isActive ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    driver.isAvailable && driver.isActive
                      ? 'bg-green-100 text-green-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    <User size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{driver.name}</h3>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Phone size={12} />
                      <span>{driver.phone}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleOpenModal(driver)}
                    className="p-1 text-green-600 hover:bg-green-50 rounded"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(driver.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                <Truck size={16} />
                <span>{driver.vehicleType}</span>
                {driver.vehicleNumber && (
                  <span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-mono">
                    {driver.vehicleNumber}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 pt-4 border-t">
                <button
                  onClick={() => handleToggleAvailable(driver.id, driver.isAvailable)}
                  disabled={!driver.isActive}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    driver.isAvailable && driver.isActive
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  } ${!driver.isActive ? 'cursor-not-allowed' : ''}`}
                >
                  {driver.isAvailable ? 'متاح' : 'مشغول'}
                </button>
                <button
                  onClick={() => handleToggleActive(driver.id, driver.isActive)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                    driver.isActive
                      ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                      : 'bg-red-100 text-red-700 hover:bg-red-200'
                  }`}
                >
                  {driver.isActive ? 'نشط' : 'غير نشط'}
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* نموذج الإضافة/التعديل */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={selectedDriver ? 'تعديل بيانات السائق' : 'إضافة سائق جديد'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم السائق</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">رقم الجوال</label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نوع المركبة</label>
              <select
                value={formData.vehicleType}
                onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              >
                {vehicleTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">رقم اللوحة</label>
              <input
                type="text"
                value={formData.vehicleNumber}
                onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isAvailable}
                onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
                className="w-5 h-5 text-green-600 rounded"
              />
              <span>متاح للتوصيل</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-5 h-5 text-green-600 rounded"
              />
              <span>حساب نشط</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'جاري الحفظ...' : selectedDriver ? 'تحديث' : 'إضافة'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DriversPage;
