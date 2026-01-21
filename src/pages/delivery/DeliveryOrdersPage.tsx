import React, { useState } from 'react';
import { Plus, Edit, Trash2, Eye, Search, Filter } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { DeliveryOrder, DeliveryStatus, OrderItem, PaymentMethod } from '../../types';
import { deliveryOrdersService, generateOrderNumber } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const DeliveryOrdersPage: React.FC = () => {
  const { deliveryOrders, restaurants, drivers, refreshDeliveryOrders } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<DeliveryOrder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DeliveryStatus | 'all'>('all');
  const [loading, setLoading] = useState(false);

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
      alert('حدث خطأ أثناء حفظ الطلب');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;

    try {
      await deliveryOrdersService.delete(id);
      await refreshDeliveryOrders();
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('حدث خطأ أثناء حذف الطلب');
    }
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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">إدارة طلبات التوصيل</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={20} />
          <span>طلب جديد</span>
        </button>
      </div>

      {/* شريط البحث والتصفية */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="بحث برقم الطلب أو اسم العميل أو المطعم..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={20} className="text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as DeliveryStatus | 'all')}
            className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* جدول الطلبات */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">رقم الطلب</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المطعم</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">العميل</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">السائق</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الحالة</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المجموع</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الوقت</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                    لا توجد طلبات
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-mono text-green-600">
                      {order.orderNumber}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {order.restaurantName}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      <div>{order.customerName}</div>
                      <div className="text-xs text-gray-400">{order.customerPhone}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {order.driverName || '-'}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusUpdate(order.id, e.target.value as DeliveryStatus)}
                        className="text-xs border rounded px-2 py-1 focus:ring-2 focus:ring-green-500 outline-none"
                      >
                        {statusOptions.filter(o => o.value !== 'all').map(option => (
                          <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                      {order.total.toLocaleString()} ر.س
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {format(new Date(order.createdAt), 'HH:mm', { locale: ar })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setIsViewModalOpen(true);
                          }}
                          className="p-1 text-gray-600 hover:bg-gray-100 rounded"
                          title="عرض"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleOpenModal(order)}
                          className="p-1 text-green-600 hover:bg-green-50 rounded"
                          title="تعديل"
                        >
                          <Edit size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(order.id)}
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

      {/* نموذج إضافة/تعديل طلب */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={selectedOrder ? 'تعديل الطلب' : 'إضافة طلب جديد'}
        size="xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">المطعم/التموينات</label>
              <select
                required
                value={formData.restaurantId}
                onChange={(e) => setFormData({ ...formData, restaurantId: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              >
                <option value="">اختر المطعم</option>
                {activeRestaurants.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.category === 'restaurant' ? 'مطعم' : 'تموينات'})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">السائق</label>
              <select
                value={formData.driverId}
                onChange={(e) => setFormData({ ...formData, driverId: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              >
                <option value="">بدون سائق</option>
                {availableDrivers.map(d => (
                  <option key={d.id} value={d.id}>
                    {d.name} - {d.vehicleType}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* بيانات العميل */}
          <div className="border-t pt-4">
            <h3 className="font-semibold text-gray-700 mb-3">بيانات العميل</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">اسم العميل</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رقم الجوال</label>
                <input
                  type="tel"
                  required
                  value={formData.customerPhone}
                  onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
                <textarea
                  required
                  value={formData.customerAddress}
                  onChange={(e) => setFormData({ ...formData, customerAddress: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  rows={2}
                />
              </div>
            </div>
          </div>

          {/* عناصر الطلب */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-700">عناصر الطلب</h3>
              <button
                type="button"
                onClick={handleAddItem}
                className="text-sm text-green-600 hover:text-green-700"
              >
                + إضافة عنصر
              </button>
            </div>
            <div className="space-y-2">
              {formData.items.map((item, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input
                    type="text"
                    placeholder="اسم الصنف"
                    required
                    value={item.name}
                    onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                    className="flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                  <input
                    type="number"
                    min="1"
                    placeholder="الكمية"
                    required
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                    className="w-20 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="السعر"
                    required
                    value={item.price}
                    onChange={(e) => handleItemChange(index, 'price', parseFloat(e.target.value) || 0)}
                    className="w-24 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    disabled={formData.items.length === 1}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* ملخص الأسعار */}
          <div className="border-t pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">رسوم التوصيل (ر.س)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.deliveryFee}
                  onChange={(e) => setFormData({ ...formData, deliveryFee: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">طريقة الدفع</label>
                <select
                  value={formData.paymentMethod}
                  onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
                >
                  <option value="cash">نقدي</option>
                  <option value="card">بطاقة</option>
                  <option value="bank_transfer">تحويل بنكي</option>
                  <option value="wallet">محفظة إلكترونية</option>
                </select>
              </div>
            </div>
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex justify-between text-sm mb-2">
                <span>المجموع الفرعي:</span>
                <span>{calculateSubtotal().toLocaleString()} ر.س</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span>رسوم التوصيل:</span>
                <span>{formData.deliveryFee.toLocaleString()} ر.س</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>المجموع الكلي:</span>
                <span className="text-green-600">
                  {(calculateSubtotal() + formData.deliveryFee).toLocaleString()} ر.س
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              rows={2}
            />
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
              {loading ? 'جاري الحفظ...' : selectedOrder ? 'تحديث' : 'إضافة'}
            </button>
          </div>
        </form>
      </Modal>

      {/* عرض تفاصيل الطلب */}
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
          <div className="space-y-6">
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-500">رقم الطلب</p>
              <p className="text-2xl font-mono font-bold text-green-600">
                {selectedOrder.orderNumber}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">المطعم</h4>
                <p className="text-lg font-medium">{selectedOrder.restaurantName}</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">العميل</h4>
                <div className="space-y-1 text-sm">
                  <p>{selectedOrder.customerName}</p>
                  <p className="text-gray-500">{selectedOrder.customerPhone}</p>
                  <p className="text-gray-500">{selectedOrder.customerAddress}</p>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h4 className="font-semibold text-gray-700 mb-3">عناصر الطلب</h4>
              <div className="bg-gray-50 rounded-lg p-4">
                {selectedOrder.items.map((item, index) => (
                  <div key={index} className="flex justify-between py-2 border-b last:border-0">
                    <span>{item.name} × {item.quantity}</span>
                    <span className="font-medium">{(item.price * item.quantity).toLocaleString()} ر.س</span>
                  </div>
                ))}
                <div className="flex justify-between py-2 border-t mt-2">
                  <span>رسوم التوصيل</span>
                  <span>{selectedOrder.deliveryFee.toLocaleString()} ر.س</span>
                </div>
                <div className="flex justify-between py-2 font-bold text-lg">
                  <span>المجموع</span>
                  <span className="text-green-600">{selectedOrder.total.toLocaleString()} ر.س</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <p className="text-gray-500 text-sm">الحالة</p>
                <StatusBadge status={selectedOrder.status} type="delivery" />
              </div>
              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <p className="text-gray-500 text-sm">الدفع</p>
                <StatusBadge status={selectedOrder.paymentStatus} type="payment" />
              </div>
              <div className="bg-gray-50 p-3 rounded-lg text-center">
                <p className="text-gray-500 text-sm">السائق</p>
                <p className="font-medium">{selectedOrder.driverName || 'غير محدد'}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DeliveryOrdersPage;
