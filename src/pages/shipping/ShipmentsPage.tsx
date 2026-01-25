import React, { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Shipment, ShipmentStatus } from '../../types';
import { shipmentsService, generateTrackingNumber } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const ShipmentsPage: React.FC = () => {
  const { shipments, refreshShipments } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'all'>('all');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    senderName: '',
    senderPhone: '',
    senderAddress: '',
    receiverName: '',
    receiverPhone: '',
    receiverAddress: '',
    weight: 0,
    description: '',
    price: 0,
    notes: ''
  });

  const resetForm = () => {
    setFormData({
      senderName: '',
      senderPhone: '',
      senderAddress: '',
      receiverName: '',
      receiverPhone: '',
      receiverAddress: '',
      weight: 0,
      description: '',
      price: 0,
      notes: ''
    });
    setSelectedShipment(null);
  };

  const handleOpenModal = (shipment?: Shipment) => {
    if (shipment) {
      setSelectedShipment(shipment);
      setFormData({
        senderName: shipment.senderName,
        senderPhone: shipment.senderPhone,
        senderAddress: shipment.senderAddress,
        receiverName: shipment.receiverName,
        receiverPhone: shipment.receiverPhone,
        receiverAddress: shipment.receiverAddress,
        weight: shipment.weight,
        description: shipment.description,
        price: shipment.price,
        notes: shipment.notes || ''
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
      if (selectedShipment) {
        await shipmentsService.update(selectedShipment.id, formData);
      } else {
        await shipmentsService.create({
          ...formData,
          trackingNumber: generateTrackingNumber(),
          status: 'pending',
          paymentStatus: 'pending',
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
      await refreshShipments();
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error saving shipment:', error);
      alert('حدث خطأ أثناء حفظ الشحنة');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه الشحنة؟')) return;

    try {
      await shipmentsService.delete(id);
      await refreshShipments();
    } catch (error) {
      console.error('Error deleting shipment:', error);
      alert('حدث خطأ أثناء حذف الشحنة');
    }
  };

  const handleStatusUpdate = async (id: string, status: ShipmentStatus) => {
    try {
      await shipmentsService.update(id, { 
        status,
        ...(status === 'delivered' ? { deliveredAt: new Date() } : {})
      });
      await refreshShipments();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // تصفية الشحنات
  const filteredShipments = shipments.filter(shipment => {
    const matchesSearch = 
      shipment.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shipment.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      shipment.receiverName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || shipment.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const statusOptions: { value: ShipmentStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'الكل' },
    { value: 'pending', label: 'في الانتظار' },
    { value: 'received', label: 'تم الاستلام' },
    { value: 'in_warehouse', label: 'في المستودع' },
    { value: 'in_transit', label: 'في الطريق' },
    { value: 'out_for_delivery', label: 'خارج للتوصيل' },
    { value: 'delivered', label: 'تم التسليم' },
    { value: 'returned', label: 'مرتجع' },
    { value: 'cancelled', label: 'ملغي' }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-black bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
          إدارة الشحنات
        </h1>
        <button
          onClick={() => handleOpenModal()}
          className="group relative flex items-center gap-2.5 px-6 py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-2xl font-bold shadow-2xl shadow-blue-500/50 transition-all duration-500 hover:scale-105 hover:shadow-blue-500/70 hover:-translate-y-1 overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <Plus size={22} className="relative z-10 transition-transform duration-500 group-hover:rotate-90" />
          <span className="relative z-10">شحنة جديدة</span>
          <div className="absolute top-0 left-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
        </button>
      </div>

      {/* شريط البحث والتصفية */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="بحث برقم التتبع أو اسم المرسل أو المستلم..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={20} className="text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ShipmentStatus | 'all')}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* جدول الشحنات */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">رقم التتبع</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المرسل</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المستلم</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الحالة</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الدفع</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">السعر</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">التاريخ</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredShipments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                    لا توجد شحنات
                  </td>
                </tr>
              ) : (
                filteredShipments.map((shipment) => (
                  <tr key={shipment.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-mono text-blue-600">
                      {shipment.trackingNumber}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <div>{shipment.senderName}</div>
                      <div className="text-xs text-gray-400">{shipment.senderPhone}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <div>{shipment.receiverName}</div>
                      <div className="text-xs text-gray-400">{shipment.receiverPhone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={shipment.status}
                        onChange={(e) => handleStatusUpdate(shipment.id, e.target.value as ShipmentStatus)}
                        className="text-xs border rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                      >
                        {statusOptions.filter(o => o.value !== 'all').map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={shipment.paymentStatus} type="payment" />
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {shipment.price.toLocaleString()} ر.س
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {format(new Date(shipment.createdAt), 'dd/MM/yyyy', { locale: ar })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setSelectedShipment(shipment);
                            setIsViewModalOpen(true);
                          }}
                          className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                          title="عرض"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleOpenModal(shipment)}
                          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          title="تعديل"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(shipment.id)}
                          className="p-1 text-red-600 hover:bg-red-50 rounded"
                          title="حذف"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* نموذج إضافة/تعديل شحنة */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={selectedShipment ? 'تعديل الشحنة' : 'إضافة شحنة جديدة'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* بيانات المرسل */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 border-b pb-2">بيانات المرسل</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                <input
                  type="text"
                  required
                  value={formData.senderName}
                  onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رقم الجوال</label>
                <input
                  type="tel"
                  required
                  value={formData.senderPhone}
                  onChange={(e) => setFormData({ ...formData, senderPhone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
                <textarea
                  required
                  value={formData.senderAddress}
                  onChange={(e) => setFormData({ ...formData, senderAddress: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  rows={2}
                />
              </div>
            </div>

            {/* بيانات المستلم */}
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-700 border-b pb-2">بيانات المستلم</h3>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                <input
                  type="text"
                  required
                  value={formData.receiverName}
                  onChange={(e) => setFormData({ ...formData, receiverName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رقم الجوال</label>
                <input
                  type="tel"
                  required
                  value={formData.receiverPhone}
                  onChange={(e) => setFormData({ ...formData, receiverPhone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
                <textarea
                  required
                  value={formData.receiverAddress}
                  onChange={(e) => setFormData({ ...formData, receiverAddress: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  rows={2}
                />
              </div>
            </div>
          </div>

          {/* تفاصيل الشحنة */}
          <div className="space-y-4 pt-4 border-t">
            <h3 className="font-semibold text-gray-700">تفاصيل الشحنة</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الوزن (كجم)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">السعر (ر.س)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                rows={2}
              />
            </div>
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
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'جاري الحفظ...' : selectedShipment ? 'تحديث' : 'إضافة'}
            </button>
          </div>
        </form>
      </Modal>

      {/* عرض تفاصيل الشحنة */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedShipment(null);
        }}
        title="تفاصيل الشحنة"
        size="lg"
      >
        {selectedShipment && (
          <div className="space-y-6">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-500">رقم التتبع</p>
              <p className="text-2xl font-mono font-bold text-blue-600">
                {selectedShipment.trackingNumber}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">المرسل</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">الاسم:</span> {selectedShipment.senderName}</p>
                  <p><span className="text-gray-500">الجوال:</span> {selectedShipment.senderPhone}</p>
                  <p><span className="text-gray-500">العنوان:</span> {selectedShipment.senderAddress}</p>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">المستلم</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">الاسم:</span> {selectedShipment.receiverName}</p>
                  <p><span className="text-gray-500">الجوال:</span> {selectedShipment.receiverPhone}</p>
                  <p><span className="text-gray-500">العنوان:</span> {selectedShipment.receiverAddress}</p>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-semibold text-gray-700 mb-3">تفاصيل الشحنة</h4>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-500">الحالة</p>
                  <StatusBadge status={selectedShipment.status} type="shipment" />
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-500">الدفع</p>
                  <StatusBadge status={selectedShipment.paymentStatus} type="payment" />
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-500">السعر</p>
                  <p className="font-semibold">{selectedShipment.price.toLocaleString()} ر.س</p>
                </div>
              </div>
            </div>

            {selectedShipment.notes && (
              <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-700 mb-2">ملاحظات</h4>
                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                  {selectedShipment.notes}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ShipmentsPage;
