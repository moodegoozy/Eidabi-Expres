import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, AlertTriangle, Package, Truck } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { WarehouseItem } from '../../types';
import { warehouseService } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlertDialog from '../../components/common/AlertDialog';
import StatusBadge from '../../components/common/StatusBadge';
import { useDialog } from '../../hooks/useDialog';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const WarehousePage: React.FC = () => {
  const { warehouseItems, shipments, refreshWarehouse } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WarehouseItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const { alertState, showAlert, hideAlert, confirmState, showConfirm, hideConfirm, handleConfirm } = useDialog();

  const [formData, setFormData] = useState({
    itemCode: '',
    name: '',
    description: '',
    quantity: 0,
    minQuantity: 5,
    unitPrice: 0,
    category: '',
    location: ''
  });

  const categories = ['all', ...new Set(warehouseItems.map(i => i.category).filter(Boolean))];

  const resetForm = () => {
    setFormData({
      itemCode: '',
      name: '',
      description: '',
      quantity: 0,
      minQuantity: 5,
      unitPrice: 0,
      category: '',
      location: ''
    });
    setSelectedItem(null);
  };

  const handleOpenModal = (item?: WarehouseItem) => {
    if (item) {
      setSelectedItem(item);
      setFormData({
        itemCode: item.itemCode,
        name: item.name,
        description: item.description,
        quantity: item.quantity,
        minQuantity: item.minQuantity,
        unitPrice: item.unitPrice,
        category: item.category,
        location: item.location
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
      if (selectedItem) {
        await warehouseService.update(selectedItem.id, formData);
      } else {
        await warehouseService.create({
          ...formData,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
      await refreshWarehouse();
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error saving item:', error);
      showAlert({ message: 'حدث خطأ أثناء حفظ العنصر', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    showConfirm(
      {
        title: 'تأكيد الحذف',
        message: 'هل أنت متأكد من حذف هذا العنصر؟\n\nلا يمكن التراجع عن هذا الإجراء.',
        confirmText: 'حذف',
        cancelText: 'إلغاء',
        type: 'danger'
      },
      async () => {
        try {
          await warehouseService.delete(id);
          await refreshWarehouse();
        } catch (error) {
          console.error('Error deleting item:', error);
          showAlert({ message: 'حدث خطأ أثناء حذف العنصر', type: 'error' });
        }
      }
    );
  };

  const handleQuantityUpdate = async (id: string, change: number) => {
    const item = warehouseItems.find(i => i.id === id);
    if (!item) return;

    const newQuantity = Math.max(0, item.quantity + change);
    try {
      await warehouseService.update(id, { quantity: newQuantity });
      await refreshWarehouse();
    } catch (error) {
      console.error('Error updating quantity:', error);
    }
  };

  const filteredItems = warehouseItems.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.itemCode.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const lowStockItems = warehouseItems.filter(i => i.quantity <= i.minQuantity);
  
  // الشحنات الموجودة في المستودع
  const warehouseShipments = shipments.filter(s => s.status === 'in_warehouse');

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header فخم جداً */}
      <div className="relative bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 rounded-3xl p-8 shadow-2xl overflow-hidden">
        {/* خلفية زخرفية متحركة */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-12 -right-12 w-56 h-56 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-8 -left-8 w-72 h-72 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/3 w-40 h-40 bg-white rounded-full blur-2xl animate-pulse" style={{ animationDelay: '0.5s' }}></div>
        </div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center shadow-2xl border border-white/30">
              <Package className="w-14 h-14 text-white" />
            </div>
            <div>
              <h1 className="text-5xl font-black text-white mb-3 drop-shadow-lg">إدارة المستودع</h1>
              <p className="text-emerald-100 text-xl font-bold flex items-center gap-2">
                متابعة شاملة للمخزون - {filteredItems.length} من {warehouseItems.length} صنف
              </p>
            </div>
          </div>
          
          <button
            onClick={() => handleOpenModal()}
            className="group relative flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 text-white rounded-2xl font-black text-xl shadow-2xl shadow-orange-500/50 transition-all duration-500 hover:scale-105 hover:shadow-orange-500/70 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <Plus size={28} className="relative z-10 transition-transform duration-500 group-hover:rotate-180" />
            <span className="relative z-10">إضافة عنصر</span>
            <div className="absolute top-0 left-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
          </button>
        </div>
      </div>

      {/* تنبيه المخزون المنخفض - أفخم */}
      {lowStockItems.length > 0 && (
        <div className="relative bg-gradient-to-r from-red-500 via-orange-500 to-amber-500 rounded-3xl shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
                <AlertTriangle size={32} className="text-white animate-pulse" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-white mb-1">⚠️ تنبيه: مخزون منخفض!</h3>
                <p className="text-red-100 text-lg font-bold">{lowStockItems.length} عنصر يحتاج إعادة تعبئة</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              {lowStockItems.map(item => (
                <div
                  key={item.id}
                  className="px-5 py-3 bg-white/20 backdrop-blur-xl text-white rounded-2xl text-lg font-black border-2 border-white/30 shadow-xl"
                >
                  📦 {item.name} ({item.quantity} متبقي)
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* الشحنات في المستودع */}
      {warehouseShipments.length > 0 && (
        <div className="relative bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 rounded-3xl shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative p-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center">
                <Truck size={32} className="text-white" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-white mb-1">📦 الشحنات في المستودع</h3>
                <p className="text-cyan-100 text-lg font-bold">{warehouseShipments.length} شحنة موجودة حالياً</p>
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border-2 border-white/30">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {warehouseShipments.map(shipment => (
                  <div
                    key={shipment.id}
                    className="bg-white/20 backdrop-blur-xl rounded-2xl p-5 border-2 border-white/40 hover:bg-white/30 transition-all duration-300 hover:scale-105"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <p className="text-xs font-mono font-black text-white/80 bg-white/20 px-2 py-1 rounded-lg inline-block mb-2">
                          {shipment.trackingNumber}
                        </p>
                        <h4 className="text-lg font-black text-white mb-1">
                          {shipment.senderName} → {shipment.receiverName}
                        </h4>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-between text-white/90 font-bold">
                        <span>الوزن:</span>
                        <span>{shipment.weight} كجم</span>
                      </div>
                      <div className="flex items-center justify-between text-white/90 font-bold">
                        <span>السعر:</span>
                        <span className="text-yellow-300 font-black">{shipment.price} ر.س</span>
                      </div>
                      <div className="flex items-center justify-between text-white/90 font-bold">
                        <span>التاريخ:</span>
                        <span>{format(new Date(shipment.createdAt), 'dd/MM/yyyy', { locale: ar })}</span>
                      </div>
                      <div className="pt-2 border-t border-white/30">
                        <StatusBadge status={shipment.paymentStatus} type="payment" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* شريط البحث والتصفية الفخم */}
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-green-100 to-emerald-100 rounded-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-green-500 z-10" size={24} />
            <input
              type="text"
              placeholder="🔍 بحث بالاسم أو رمز العنصر..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="relative w-full pr-14 pl-6 py-4 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-2xl focus:ring-4 focus:ring-green-500/30 focus:border-green-500 outline-none transition-all duration-300 font-bold text-lg placeholder:text-green-400"
            />
        </div>
        <div className="flex items-center gap-3 bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-4 rounded-2xl border-2 border-purple-200">
          <span className="font-black text-purple-700">التصنيف:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-transparent border-none outline-none font-black text-lg text-purple-700 cursor-pointer"
          >
            <option value="all" className="font-bold">الكل</option>
            {categories.filter(c => c !== 'all').map(cat => (
              <option key={cat} value={cat} className="font-bold">{cat}</option>
            ))}
          </select>
        </div>
      </div>
    </div>

      {/* شبكة العناصر الفخمة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.length === 0 ? (
          <div className="col-span-full bg-white rounded-3xl shadow-xl border border-gray-100 py-20">
            <div className="text-center">
              <div className="w-32 h-32 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Package size={64} className="text-gray-400" />
              </div>
              <p className="text-2xl font-black text-gray-500">لا توجد عناصر</p>
              <p className="text-gray-400 mt-2 font-bold">ابدأ بإضافة عنصر جديد للمستودع</p>
            </div>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className={`group relative bg-white rounded-3xl shadow-xl border-2 p-6 transition-all duration-300 hover:scale-105 hover:shadow-2xl ${
                item.quantity <= item.minQuantity 
                  ? 'border-red-400 bg-gradient-to-br from-red-50 to-orange-50' 
                  : 'border-gray-200 hover:border-green-400'
              }`}
            >
              {item.quantity <= item.minQuantity && (
                <div className="absolute -top-3 -right-3 w-12 h-12 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl flex items-center justify-center shadow-xl animate-bounce">
                  <AlertTriangle size={24} className="text-white" />
                </div>
              )}
              
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <p className="text-xs text-gray-500 font-mono font-bold bg-gray-100 px-2 py-1 rounded-lg inline-block mb-2">{item.itemCode}</p>
                  <h3 className="text-xl font-black text-gray-900">{item.name}</h3>
                  {item.category && (
                    <span className="inline-block mt-2 px-3 py-1 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-xs font-black">
                      {item.category}
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleOpenModal(item)}
                    className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-110 flex items-center justify-center"
                  >
                    <Edit size={20} />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="w-11 h-11 bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 hover:scale-110 flex items-center justify-center"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>

              {item.description && (
                <p className="text-sm text-gray-600 mb-4 font-bold bg-gray-50 p-3 rounded-xl">{item.description}</p>
              )}

              <div className="space-y-4 mb-4">
                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
                  <span className="text-sm font-black text-gray-700">الكمية المتوفرة:</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleQuantityUpdate(item.id, -1)}
                      className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white rounded-xl font-black text-xl shadow-lg transition-all duration-300 hover:scale-110"
                    >
                      -
                    </button>
                    <span className="text-2xl font-black text-blue-600 min-w-[50px] text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleQuantityUpdate(item.id, 1)}
                      className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl font-black text-xl shadow-lg transition-all duration-300 hover:scale-110"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl">
                  <span className="text-sm font-black text-gray-700">الحد الأدنى:</span>
                  <span className="text-lg font-black text-orange-600">{item.minQuantity}</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                  <span className="text-sm font-black text-gray-700">سعر الوحدة:</span>
                  <span className="text-2xl font-black bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    {item.unitPrice} ر.س
                  </span>
                </div>

                {item.location && (
                  <div className="flex items-center justify-between p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl">
                    <span className="text-sm font-black text-gray-700">📍 الموقع:</span>
                    <span className="text-sm font-black text-purple-700">{item.location}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t-2 border-dashed border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black text-gray-500">القيمة الإجمالية:</span>
                  <span className="text-xl font-black bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                    {(item.quantity * item.unitPrice).toFixed(2)} ر.س
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* نموذج إضافة/تعديل عنصر */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={selectedItem ? 'تعديل العنصر' : 'إضافة عنصر جديد'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">رمز العنصر</label>
              <input
                type="text"
                required
                value={formData.itemCode}
                onChange={(e) => setFormData({ ...formData, itemCode: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الكمية</label>
              <input
                type="number"
                min="0"
                required
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الحد الأدنى</label>
              <input
                type="number"
                min="0"
                required
                value={formData.minQuantity}
                onChange={(e) => setFormData({ ...formData, minQuantity: parseInt(e.target.value) || 0 })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">السعر (ر.س)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={formData.unitPrice}
                onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
              <input
                type="text"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="مثال: إلكترونيات"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">الموقع</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="مثال: رف A-1"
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
              {loading ? 'جاري الحفظ...' : selectedItem ? 'تحديث' : 'إضافة'}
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

export default WarehousePage;
