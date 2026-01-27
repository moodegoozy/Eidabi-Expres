import React, { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Search, Filter, DollarSign } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { DeliveryOrder, DeliveryStatus, OrderItem, PaymentMethod } from '../../types';
import { deliveryOrdersService, generateOrderNumber } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import PaymentStatusModal from '../../components/common/PaymentStatusModal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlertDialog from '../../components/common/AlertDialog';
import StatusBadge from '../../components/common/StatusBadge';
import { useDialog } from '../../hooks/useDialog';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const DeliveryOrdersPage: React.FC = () => {
  const { deliveryOrders, restaurants, drivers, refreshDeliveryOrders } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<DeliveryOrder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | 'all'>('all');
  const [loading, setLoading] = useState(false);
  const { alertState, showAlert, hideAlert, confirmState, showConfirm, hideConfirm, handleConfirm } = useDialog();

  const [formData, setFormData] = useState<{
    restaurantId: string;
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    items: OrderItem[];
    deliveryFee: number;
    paymentMethod: PaymentMethod;
    driverId: string;
    notes: string;
  }>({
    restaurantId: '',
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    items: [{ name: '', quantity: 1, price: 0 }],
    deliveryFee: 10,
    paymentMethod: 'cash',
    driverId: '',
    notes: ''
  });

  const resetForm = () => {
    setFormData({
      restaurantId: '',
      customerName: '',
      customerPhone: '',
      customerAddress: '',
      items: [{ name: '', quantity: 1, price: 0 }],
      deliveryFee: 10,
      paymentMethod: 'cash',
      driverId: '',
      notes: ''
    });
    setSelectedOrder(null);
  };

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  };

  const handleOpenModal = (order?: DeliveryOrder) => {
    if (order) {
      setSelectedOrder(order);
      setFormData({
        restaurantId: order.restaurantId,
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        customerAddress: order.customerAddress,
        items: order.items,
        deliveryFee: order.deliveryFee,
        paymentMethod: order.paymentMethod,
        driverId: order.driverId || '',
        notes: order.notes || ''
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { name: '', quantity: 1, price: 0 }]
    });
  };

  const handleRemoveItem = (index: number) => {
    if (formData.items.length > 1) {
      setFormData({
        ...formData,
        items: formData.items.filter((_, i) => i !== index)
      });
    }
  };

  const handleItemChange = (index: number, field: keyof OrderItem, value: string | number) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const restaurant = restaurants.find(r => r.id === formData.restaurantId);
    const driver = drivers.find(d => d.id === formData.driverId);
    const subtotal = calculateSubtotal();

    try {
      if (selectedOrder) {
        await deliveryOrdersService.update(selectedOrder.id, {
          ...formData,
          restaurantName: restaurant?.name || '',
          subtotal,
          total: subtotal + formData.deliveryFee,
          driverName: driver?.name
        });
      } else {
        await deliveryOrdersService.create({
          ...formData,
          orderNumber: generateOrderNumber(),
          restaurantName: restaurant?.name || '',
          subtotal,
          total: subtotal + formData.deliveryFee,
          status: 'pending',
          paymentStatus: 'pending',
          driverName: driver?.name,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
      await refreshDeliveryOrders();
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error saving order:', error);
      showAlert({ message: 'حدث خطأ أثناء حفظ الطلب', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (order: DeliveryOrder) => {
    showConfirm(
      {
        title: 'تأكيد الحذف',
        message: `هل أنت متأكد من حذف الطلب رقم "${order.orderNumber}"?\n\nلا يمكن التراجع عن هذا الإجراء.`,
        confirmText: 'حذف',
        cancelText: 'إلغاء',
        type: 'danger'
      },
      async () => {
        try {
          await deliveryOrdersService.delete(order.id);
          await refreshDeliveryOrders();
        } catch (error) {
          console.error('Error deleting order:', error);
          showAlert({ message: 'حدث خطأ أثناء حذف الطلب', type: 'error' });
        }
      }
    );
  };

  const handleStatusUpdate = async (id: string, status: DeliveryStatus) => {
    try {
      await deliveryOrdersService.update(id, {
        status,
        ...(status === 'delivered' ? { deliveredAt: new Date(), paymentStatus: 'paid' } : {})
      });
      await refreshDeliveryOrders();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handlePaymentStatusUpdate = async (invoiceUrl?: string) => {
    if (!selectedOrder) return;
    
    try {
      await deliveryOrdersService.update(selectedOrder.id, {
        paymentStatus: 'paid',
        paidAt: new Date(),
        ...(invoiceUrl ? { invoiceUrl } : {})
      });
      await refreshDeliveryOrders();
    } catch (error) {
      console.error('Error updating payment status:', error);
      throw error;
    }
  };

  const filteredOrders = deliveryOrders.filter(order => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.restaurantName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statusOptions: { value: DeliveryStatus | 'all'; label: string }[] = [
    { value: 'all', label: 'الكل' },
    { value: 'pending', label: 'في الانتظار' },
    { value: 'confirmed', label: 'تم التأكيد' },
    { value: 'preparing', label: 'قيد التحضير' },
    { value: 'ready', label: 'جاهز للتوصيل' },
    { value: 'picked_up', label: 'تم الاستلام' },
    { value: 'in_transit', label: 'في الطريق' },
    { value: 'delivered', label: 'تم التوصيل' },
    { value: 'cancelled', label: 'ملغي' }
  ];

  const activeRestaurants = restaurants.filter(r => r.isActive);
  const availableDrivers = drivers.filter(d => d.isActive);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 rounded-2xl p-6 shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-indigo-600/20 to-purple-600/20 backdrop-blur-3xl"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"></div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/30">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-black text-white mb-2">طلبات التوصيل</h1>
              <p className="text-blue-200 text-lg font-semibold">
                إدارة ومتابعة جميع الطلبات - {filteredOrders.length} من {deliveryOrders.length}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => handleOpenModal()}
            className="group relative flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 text-white rounded-2xl font-black text-lg shadow-2xl shadow-emerald-500/50 transition-all duration-500 hover:scale-105 hover:shadow-emerald-500/70 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <Plus size={24} className="relative z-10 transition-transform duration-500 group-hover:rotate-180" />
            <span className="relative z-10">طلب جديد</span>
            <div className="absolute top-0 left-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
          </button>
        </div>
      </div>

      {/* شريط البحث والتصفية الفخم */}
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100/50 p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-xl opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-500 z-10" size={22} />
            <input
              type="text"
              placeholder="🔍 بحث برقم الطلب أو اسم العميل أو المطعم..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="relative w-full pr-12 pl-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 outline-none transition-all duration-300 font-bold text-lg placeholder:text-blue-400"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 rounded-xl border-2 border-purple-200">
              <Filter size={22} className="text-purple-600" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as DeliveryStatus | 'all')}
                className="bg-transparent border-none outline-none font-bold text-lg text-purple-700 cursor-pointer"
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

      {/* جدول الطلبات الفخم */}
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100/50 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl font-black text-gray-800 flex items-center gap-3">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            قائمة الطلبات
            <span className="text-sm bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold">
              {filteredOrders.length}
            </span>
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-100 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">رقم الطلب</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">المطعم</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">العميل</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">السائق</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">حالة الدفع</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">المجموع</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الوقت</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center">
                        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <div className="text-center">
                        <p className="text-xl font-bold text-gray-500">لا توجد طلبات</p>
                        <p className="text-gray-400 mt-1">ابدأ بإضافة طلب جديد</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order, index) => (
                  <tr key={order.id} className="group hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30 transition-all duration-300">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </div>
                        <span className="font-mono font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                          {order.orderNumber}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-800">{order.restaurantName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="font-bold text-gray-800">{order.customerName}</div>
                        <div className="text-sm text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded inline-block">
                          {order.customerPhone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {order.driverName ? (
                        <span className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full font-bold">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          {order.driverName}
                        </span>
                      ) : (
                        <span className="text-gray-400 font-bold">غير محدد</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order.id, e.target.value as DeliveryStatus)}
                        className="bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none font-bold text-sm transition-all duration-300 hover:shadow-lg"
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
                        <StatusBadge status={order.paymentStatus} type="payment" />
                        {order.paymentStatus !== 'paid' && (
                          <button
                            onClick={() => {
                              setSelectedOrder(order);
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
                      <div className="font-black text-xl bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        {order.total.toLocaleString()} ر.س
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-gray-600 bg-gray-50 px-3 py-1 rounded-lg">
                        {format(new Date(order.createdAt), 'HH:mm', { locale: ar })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsViewModalOpen(true);
                          }}
                          className="group/btn relative w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                        >
                          <Eye size={18} className="transition-transform duration-300 group-hover/btn:scale-110" />
                          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 rounded-xl transition-opacity duration-300"></div>
                        </button>
                        <button
                          onClick={() => handleOpenModal(order)}
                          className="group/btn relative w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg hover:shadow-amber-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                        >
                          <Edit size={18} className="transition-transform duration-300 group-hover/btn:rotate-12" />
                          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover/btn:opacity-100 rounded-xl transition-opacity duration-300"></div>
                        </button>
                        <button
                          onClick={() => handleDelete(order)}
                          className="group/btn relative w-10 h-10 bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                        >
                          <Trash2 size={18} className="transition-transform duration-300 group-hover/btn:scale-110" />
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

      {/* نموذج إضافة/تعديل طلب الفخم */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={selectedOrder ? 'تعديل الطلب' : 'إضافة طلب جديد'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* اختيار المطعم والسائق */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">المطعم/التموينات ⭐</label>
              <select
                required
                value={formData.restaurantId}
                onChange={(e) => setFormData({ ...formData, restaurantId: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-bold transition-all duration-300"
              >
                <option value="">اختر المطعم</option>
                {activeRestaurants.map(r => (
                  <option key={r.id} value={r.id} className="font-bold">
                    {r.name} ({r.category === 'restaurant' ? '🍽️ مطعم' : '🏪 تموينات'})
                  </option>
                ))}
              </select>
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">السائق 🚗</label>
              <select
                value={formData.driverId}
                onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-bold transition-all duration-300"
              >
                <option value="">بدون سائق محدد</option>
                {availableDrivers.map(d => (
                  <option key={d.id} value={d.id} className="font-bold">
                    👤 {d.name} - {d.vehicleType}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* بيانات العميل */}
          <div className="relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-6 border-2 border-purple-200/50">
              <h3 className="font-black text-xl text-purple-800 mb-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                  <span className="text-white text-sm">👤</span>
                </div>
                بيانات العميل
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-black text-purple-800">اسم العميل ⭐</label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none font-bold transition-all duration-300"
                    placeholder="أدخل اسم العميل"
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-sm font-black text-purple-800">رقم الجوال ⭐</label>
                  <input
                    type="tel"
                    required
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none font-bold font-mono transition-all duration-300"
                    placeholder="05xxxxxxxx"
                  />
                </div>
                <div className="md:col-span-2 space-y-3">
                  <label className="block text-sm font-black text-purple-800">العنوان ⭐</label>
                  <textarea
                    required
                    value={formData.customerAddress}
                    onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-purple-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none font-bold transition-all duration-300 resize-none"
                    rows={3}
                    placeholder="أدخل عنوان التوصيل بالتفصيل..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* عناصر الطلب */}
          <div className="relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"></div>
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-3xl p-6 border-2 border-orange-200/50">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-black text-xl text-orange-800 flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                    <span className="text-white text-sm">🛒</span>
                  </div>
                  عناصر الطلب
                </h3>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl font-bold hover:shadow-lg transition-all duration-300 hover:scale-105"
                >
                  <Plus size={18} />
                  إضافة صنف
                </button>
              </div>
              
              <div className="space-y-4">
                {formData.items.map((item, index) => (
                  <div key={index} className="flex gap-4 items-end bg-white/80 p-4 rounded-2xl border border-orange-200">
                    <div className="flex-1 space-y-2">
                      <label className="block text-xs font-bold text-orange-700">اسم الصنف</label>
                      <input
                        type="text"
                        placeholder="مثال: برجر لحم"
                        required
                        value={item.name}
                        onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                        className="w-full px-3 py-2 border-2 border-orange-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none font-bold text-sm"
                      />
                    </div>
                    <div className="w-20 space-y-2">
                      <label className="block text-xs font-bold text-orange-700">الكمية</label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                        className="w-full px-3 py-2 border-2 border-orange-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none font-bold text-sm text-center"
                      />
                    </div>
                    <div className="w-28 space-y-2">
                      <label className="block text-xs font-bold text-orange-700">السعر (ر.س)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        required
                        value={item.price}
                        onChange={(e) => handleItemChange(index, 'price', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border-2 border-orange-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none font-bold text-sm"
                      />
                    </div>
                    <div className="w-16 space-y-2">
                      <label className="block text-xs font-bold text-orange-700">المجموع</label>
                      <div className="h-10 bg-gray-100 rounded-xl flex items-center justify-center font-black text-sm text-gray-700">
                        {(item.quantity * item.price).toFixed(2)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="w-12 h-12 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors duration-300 flex items-center justify-center disabled:opacity-50"
                      disabled={formData.items.length === 1}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ملخص الأسعار وطريقة الدفع */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"></div>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-6 border-2 border-green-200/50">
                <h3 className="font-black text-lg text-green-800 mb-4 flex items-center gap-3">
                  <span className="text-2xl">💰</span>
                  ملخص الأسعار
                </h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-white/80 rounded-xl">
                    <span className="font-bold text-gray-700">المجموع الفرعي:</span>
                    <span className="font-black text-lg text-green-600">{calculateSubtotal().toFixed(2)} ر.س</span>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="block text-sm font-black text-green-800">رسوم التوصيل (ر.س)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.deliveryFee}
                      onChange={(e) => setFormData({ ...formData, deliveryFee: parseFloat(e.target.value) || 0 })}
                      className="w-full px-4 py-3 bg-white/80 border-2 border-green-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none font-bold"
                    />
                  </div>
                  
                  <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl text-white">
                    <span className="font-black text-lg">الإجمالي النهائي:</span>
                    <span className="font-black text-2xl">{(calculateSubtotal() + formData.deliveryFee).toFixed(2)} ر.س</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              {/* طريقة الدفع */}
              <div className="relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-3xl p-6 border-2 border-blue-200/50">
                  <h3 className="font-black text-lg text-blue-800 mb-4 flex items-center gap-3">
                    <span className="text-2xl">💳</span>
                    طريقة الدفع
                  </h3>
                  
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 p-3 bg-white/80 rounded-xl cursor-pointer hover:bg-white transition-colors duration-300">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cash"
                        checked={formData.paymentMethod === 'cash'}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })}
                        className="w-5 h-5 text-blue-600"
                      />
                      <span className="font-bold text-gray-800">💵 نقدي عند التوصيل</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-white/80 rounded-xl cursor-pointer hover:bg-white transition-colors duration-300">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="card"
                        checked={formData.paymentMethod === 'card'}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })}
                        className="w-5 h-5 text-blue-600"
                      />
                      <span className="font-bold text-gray-800">💳 بطاقة ائتمانية</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 bg-white/80 rounded-xl cursor-pointer hover:bg-white transition-colors duration-300">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="bank_transfer"
                        checked={formData.paymentMethod === 'bank_transfer'}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as PaymentMethod })}
                        className="w-5 h-5 text-blue-600"
                      />
                      <span className="font-bold text-gray-800">🏦 تحويل بنكي</span>
                    </label>
                  </div>
                </div>
              </div>
              
              {/* الملاحظات */}
              <div className="relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full"></div>
                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-3xl p-6 border-2 border-amber-200/50">
                  <h3 className="font-black text-lg text-amber-800 mb-4 flex items-center gap-3">
                    <span className="text-2xl">📝</span>
                    ملاحظات إضافية
                  </h3>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-amber-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none font-bold resize-none"
                    rows={3}
                    placeholder="أي ملاحظات خاصة للطلب..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* أزرار الحفظ والإلغاء */}
          <div className="flex gap-4 justify-end pt-6 border-t-2 border-gray-200">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              className="px-8 py-3 bg-gray-500 text-white rounded-xl font-bold hover:bg-gray-600 transition-colors duration-300"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="group relative px-12 py-3 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-xl font-bold text-lg shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/40 transition-all duration-500 hover:scale-105 disabled:opacity-50"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
              <div className="relative flex items-center gap-3">
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <span>{selectedOrder ? '✏️ تحديث الطلب' : '➕ إضافة الطلب'}</span>
                  </>
                )}
              </div>
            </button>
          </div>
        </form>
      </Modal>

      {/* عرض تفاصيل الطلب الفخم */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedOrder(null);
        }}
        title="تفاصيل الطلب"
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-8">
            {/* رأس الطلب */}
            <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-3xl p-6 text-white">
              <div className="absolute inset-0 bg-white/10 backdrop-blur-3xl"></div>
              <div className="relative text-center">
                <h3 className="text-2xl font-black mb-2">🧾 تفاصيل الطلب</h3>
                <div className="text-4xl font-mono font-black bg-white/20 inline-block px-6 py-3 rounded-2xl">
                  {selectedOrder.orderNumber}
                </div>
                <p className="text-blue-200 mt-2 font-bold">
                  {format(new Date(selectedOrder.createdAt), 'PPPP - HH:mm', { locale: ar })}
                </p>
              </div>
            </div>

            {/* معلومات المطعم والعميل */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"></div>
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-3xl p-6 border-2 border-orange-200/50">
                  <h4 className="font-black text-xl text-orange-800 mb-4 flex items-center gap-3">
                    <span className="text-2xl">🏪</span>
                    المطعم
                  </h4>
                  <p className="text-2xl font-black text-gray-800">{selectedOrder.restaurantName}</p>
                </div>
              </div>
              
              <div className="relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"></div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-6 border-2 border-green-200/50">
                  <h4 className="font-black text-xl text-green-800 mb-4 flex items-center gap-3">
                    <span className="text-2xl">👤</span>
                    العميل
                  </h4>
                  <div className="space-y-3">
                    <p className="text-xl font-bold text-gray-800">{selectedOrder.customerName}</p>
                    <p className="font-mono font-bold bg-white/80 px-3 py-2 rounded-lg text-green-700">
                      📞 {selectedOrder.customerPhone}
                    </p>
                    <p className="text-sm font-bold text-gray-600 bg-white/80 px-3 py-2 rounded-lg">
                      📍 {selectedOrder.customerAddress}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* عناصر الطلب */}
            <div className="relative">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-6 border-2 border-purple-200/50">
                <h4 className="font-black text-xl text-purple-800 mb-6 flex items-center gap-3">
                  <span className="text-2xl">🛒</span>
                  عناصر الطلب
                </h4>
                
                <div className="space-y-3">
                  {selectedOrder.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-4 bg-white/80 rounded-2xl border border-purple-200">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-xl flex items-center justify-center font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-bold text-lg text-gray-800">{item.name}</p>
                          <p className="text-sm text-purple-600 font-bold">
                            الكمية: {item.quantity} × {item.price.toFixed(2)} ر.س
                          </p>
                        </div>
                      </div>
                      <div className="text-2xl font-black bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        {(item.price * item.quantity).toFixed(2)} ر.س
                      </div>
                    </div>
                  ))}
                </div>

                {/* ملخص الأسعار */}
                <div className="mt-6 space-y-3">
                  <div className="flex justify-between items-center p-4 bg-white/80 rounded-2xl">
                    <span className="font-bold text-gray-700">المجموع الفرعي:</span>
                    <span className="font-black text-xl text-gray-800">{selectedOrder.subtotal.toFixed(2)} ر.س</span>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white/80 rounded-2xl">
                    <span className="font-bold text-gray-700">رسوم التوصيل:</span>
                    <span className="font-black text-xl text-blue-600">{selectedOrder.deliveryFee.toFixed(2)} ر.س</span>
                  </div>
                  <div className="flex justify-between items-center p-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl text-white">
                    <span className="font-black text-xl">الإجمالي النهائي:</span>
                    <span className="font-black text-3xl">{selectedOrder.total.toFixed(2)} ر.س</span>
                  </div>
                </div>
              </div>
            </div>

            {/* معلومات إضافية */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl opacity-10 group-hover:opacity-20 transition-opacity duration-300"></div>
                <div className="relative bg-white rounded-2xl p-6 border-2 border-blue-200 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                    <span className="text-2xl">📊</span>
                  </div>
                  <p className="text-sm font-bold text-gray-600 mb-2">حالة الطلب</p>
                  <StatusBadge status={selectedOrder.status} type="delivery" />
                </div>
              </div>
              
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl opacity-10 group-hover:opacity-20 transition-opacity duration-300"></div>
                <div className="relative bg-white rounded-2xl p-6 border-2 border-green-200 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                    <span className="text-2xl">💳</span>
                  </div>
                  <p className="text-sm font-bold text-gray-600 mb-2">حالة الدفع</p>
                  <StatusBadge status={selectedOrder.paymentStatus} type="payment" />
                  <p className="text-xs font-bold text-gray-500 mt-2">
                    {selectedOrder.paymentMethod === 'cash' && '💵 نقدي'}
                    {selectedOrder.paymentMethod === 'card' && '💳 بطاقة'}
                    {selectedOrder.paymentMethod === 'bank_transfer' && '🏦 تحويل'}
                    {selectedOrder.paymentMethod === 'wallet' && '📱 محفظة'}
                  </p>
                </div>
              </div>
              
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl opacity-10 group-hover:opacity-20 transition-opacity duration-300"></div>
                <div className="relative bg-white rounded-2xl p-6 border-2 border-amber-200 text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
                    <span className="text-2xl">🚗</span>
                  </div>
                  <p className="text-sm font-bold text-gray-600 mb-2">السائق</p>
                  {selectedOrder.driverName ? (
                    <div>
                      <p className="font-bold text-lg text-amber-700">{selectedOrder.driverName}</p>
                      <p className="text-xs text-amber-600 font-bold">✅ معيَّن</p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-gray-500">غير محدد</p>
                      <p className="text-xs text-gray-400 font-bold">⏳ في الانتظار</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* الملاحظات إذا وجدت */}
            {selectedOrder.notes && (
              <div className="relative">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-3xl p-6 border-2 border-indigo-200/50">
                  <h4 className="font-black text-xl text-indigo-800 mb-4 flex items-center gap-3">
                    <span className="text-2xl">📝</span>
                    ملاحظات
                  </h4>
                  <p className="bg-white/80 p-4 rounded-2xl font-bold text-gray-700 leading-relaxed">
                    {selectedOrder.notes}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* نافذة تحديث حالة الدفع الفخمة */}
      <PaymentStatusModal
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setSelectedOrder(null);
        }}
        onConfirm={handlePaymentStatusUpdate}
        currentAmount={selectedOrder?.total || 0}
        itemType="delivery"
        itemId={selectedOrder?.id || ''}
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

export default DeliveryOrdersPage;
