import React, { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Search, Filter, DollarSign, Package } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Shipment, ShipmentStatus } from '../../types';
import { shipmentsService, generateTrackingNumber } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import PaymentStatusModal from '../../components/common/PaymentStatusModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlertDialog from '../../components/common/AlertDialog';
import StatusBadge from '../../components/common/StatusBadge';
import { useDialog } from '../../hooks/useDialog';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const ShipmentsPage: React.FC = () => {
  const { shipments, refreshShipments } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedShipment, setSelectedShipment] = useState<Shipment | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ShipmentStatus | 'all'>('all');
  const [loading, setLoading] = useState(false);
  const { alertState, showAlert, hideAlert, confirmState, showConfirm, hideConfirm, handleConfirm } = useDialog();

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
      showAlert({ message: 'حدث خطأ أثناء حفظ الشحنة', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    showConfirm(
      {
        title: 'تأكيد الحذف',
        message: 'هل أنت متأكد من حذف هذه الشحنة؟\n\nلا يمكن التراجع عن هذا الإجراء.',
        confirmText: 'حذف',
        cancelText: 'إلغاء',
        type: 'danger'
      },
      async () => {
        try {
          await shipmentsService.delete(id);
          await refreshShipments();
        } catch (error) {
          console.error('Error deleting shipment:', error);
          showAlert({ message: 'حدث خطأ أثناء حذف الشحنة', type: 'error' });
        }
      }
    );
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

  const handlePaymentStatusUpdate = async (invoiceUrl?: string) => {
    if (!selectedShipment) return;
    
    try {
      await shipmentsService.update(selectedShipment.id, {
        paymentStatus: 'paid',
        paidAt: new Date(),
        ...(invoiceUrl ? { invoiceUrl } : {})
      });
      await refreshShipments();
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  };

  // إرسال الشحنة إلى المستودع مباشرة
  const handleSendToWarehouse = async (id: string) => {
    try {
      await shipmentsService.update(id, {
        status: 'in_warehouse'
      });
      await refreshShipments();
    } catch (error) {
      console.error('Error sending to warehouse:', error);
      showAlert({ message: 'حدث خطأ أثناء إرسال الشحنة للمستودع', type: 'error' });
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
    <div className="space-y-8 animate-fade-in">
      {/* Header فخم جداً */}
      <div className="relative bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-700 rounded-3xl p-8 shadow-2xl overflow-hidden">
        {/* خلفية زخرفية متحركة */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-12 -right-12 w-56 h-56 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-8 -left-8 w-72 h-72 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-white rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        </div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center shadow-2xl border border-white/30">
              <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <h1 className="text-5xl font-black text-white mb-3 drop-shadow-lg">إدارة الشحنات</h1>
              <p className="text-cyan-100 text-xl font-bold flex items-center gap-2">
                متابعة شاملة لجميع الشحنات - {filteredShipments.length} من {shipments.length} شحنة
              </p>
            </div>
          </div>
          
          <button
            onClick={() => handleOpenModal()}
            className="group relative flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white rounded-2xl font-black text-xl shadow-2xl shadow-orange-500/50 transition-all duration-500 hover:scale-105 hover:shadow-orange-500/70 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-400 via-red-400 to-pink-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <Plus size={28} className="relative z-10 transition-transform duration-500 group-hover:rotate-180" />
            <span className="relative z-10">شحنة جديدة</span>
            <div className="absolute top-0 left-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
          </button>
        </div>
      </div>

      {/* شريط البحث والتصفية الفخم */}
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-500 z-10" size={24} />
            <input
              type="text"
              placeholder="🔍 بحث برقم التتبع أو اسم المرسل أو المستلم..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="relative w-full pr-14 pl-6 py-4 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-200 rounded-2xl focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 outline-none transition-all duration-300 font-bold text-lg placeholder:text-blue-400"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 rounded-2xl border-2 border-purple-200">
              <Filter size={24} className="text-purple-600" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ShipmentStatus | 'all')}
                className="bg-transparent border-none outline-none font-black text-lg text-purple-700 cursor-pointer"
              >
                {statusOptions.map(option => (
                  <option key={option.value} value={option.value} className="font-bold">
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* جدول الشحنات الفخم */}
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-5 border-b-2 border-gray-200">
          <h3 className="text-2xl font-black text-gray-800 flex items-center gap-3">
            <div className="w-3 h-3 bg-blue-500 rounded-full animate-pulse"></div>
            قائمة الشحنات
            <span className="text-sm bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full font-black ml-2">
              {filteredShipments.length}
            </span>
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-100 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">رقم التتبع</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">المرسل</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">المستلم</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الدفع</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">السعر</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">التاريخ</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredShipments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center">
                        <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                        </svg>
                      </div>
                      <div className="text-center">
                        <p className="text-2xl font-black text-gray-500">لا توجد شحنات</p>
                        <p className="text-gray-400 mt-2 font-bold">ابدأ بإضافة شحنة جديدة</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredShipments.map((shipment, index) => (
                  <tr key={shipment.id} className="group hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-cyan-50/30 transition-all duration-300">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-600 text-white rounded-xl flex items-center justify-center font-black text-sm shadow-lg">
                          {index + 1}
                        </div>
                        <span className="font-mono font-black text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
                          {shipment.trackingNumber}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="font-black text-gray-800">{shipment.senderName}</div>
                        <div className="text-sm text-gray-500 font-mono bg-gray-50 px-2 py-0.5 rounded inline-block">
                          {shipment.senderPhone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="font-black text-gray-800">{shipment.receiverName}</div>
                        <div className="text-sm text-gray-500 font-mono bg-gray-50 px-2 py-0.5 rounded inline-block">
                          {shipment.receiverPhone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={shipment.status}
                        onChange={(e) => handleStatusUpdate(shipment.id, e.target.value as ShipmentStatus)}
                        className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none font-black text-sm transition-all duration-300 hover:shadow-lg"
                      >
                        {statusOptions.filter(o => o.value !== 'all').map(option => (
                          <option key={option.value} value={option.value} className="font-bold">
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={shipment.paymentStatus} type="payment" />
                        {shipment.paymentStatus !== 'paid' && (
                          <button
                            onClick={() => {
                              setSelectedShipment(shipment);
                              setIsPaymentModalOpen(true);
                            }}
                            className="group relative p-2 bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-xl hover:shadow-lg hover:shadow-emerald-500/30 transition-all duration-300 hover:scale-110"
                            title="تحديث حالة الدفع"
                          >
                            <DollarSign size={18} className="transition-transform duration-300 group-hover:scale-110" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-black text-2xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        {shipment.price} ر.س
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg">
                        {format(new Date(shipment.createdAt), 'dd/MM/yyyy', { locale: ar })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {/* زر إرسال للمستودع - يظهر فقط للشحنات pending أو received */}
                        {(shipment.status === 'pending' || shipment.status === 'received') && (
                          <button
                            onClick={() => handleSendToWarehouse(shipment.id)}
                            className="group/btn relative w-11 h-11 bg-gradient-to-br from-teal-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-teal-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                            title="إرسال للمستودع"
                          >
                            <Package size={20} className="transition-transform duration-300 group-hover/btn:scale-110" />
                            <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 rounded-xl transition-opacity duration-300"></div>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedShipment(shipment);
                            setIsViewModalOpen(true);
                          }}
                          className="group/btn relative w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                        >
                          <Eye size={20} className="transition-transform duration-300 group-hover/btn:scale-110" />
                          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 rounded-xl transition-opacity duration-300"></div>
                        </button>
                        <button
                          onClick={() => handleOpenModal(shipment)}
                          className="group/btn relative w-11 h-11 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg hover:shadow-amber-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                        >
                          <Edit size={20} className="transition-transform duration-300 group-hover/btn:rotate-12" />
                          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 rounded-xl transition-opacity duration-300"></div>
                        </button>
                        <button
                          onClick={() => handleDelete(shipment.id)}
                          className="group/btn relative w-11 h-11 bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                        >
                          <Trash2 size={20} className="transition-transform duration-300 group-hover/btn:scale-110" />
                          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 rounded-xl transition-opacity duration-300"></div>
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

      {/* Modal تغيير حالة الدفع */}
      <PaymentStatusModal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setSelectedShipment(null);
        }}
        onConfirm={handlePaymentStatusUpdate}
        itemId={selectedShipment?.id || ''}
        itemType="shipment"
        currentAmount={selectedShipment?.price || 0}
      />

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

export default ShipmentsPage;
