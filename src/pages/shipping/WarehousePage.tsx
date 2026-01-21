import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, AlertTriangle, Package } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { WarehouseItem } from '../../types';
import { warehouseService } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';

const WarehousePage: React.FC = () => {
  const { warehouseItems, refreshWarehouse } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<WarehouseItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);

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
      alert('حدث خطأ أثناء حفظ العنصر');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا العنصر؟')) return;

    try {
      await warehouseService.delete(id);
      await refreshWarehouse();
    } catch (error) {
      console.error('Error deleting item:', error);
      alert('حدث خطأ أثناء حذف العنصر');
    }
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">إدارة المستودع</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus size={20} />
          <span>إضافة عنصر</span>
        </button>
      </div>

      {/* تنبيه المخزون المنخفض */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-red-700 mb-2">
            <AlertTriangle size={20} />
            <span className="font-semibold">تنبيه: مخزون منخفض</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStockItems.map(item => (
              <span
                key={item.id}
                className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
              >
                {item.name} ({item.quantity} متبقي)
              </span>
            ))}
          </div>
        </div>
      )}

      {/* شريط البحث والتصفية */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="بحث بالاسم أو رمز العنصر..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        >
          <option value="all">جميع الفئات</option>
          {categories.filter(c => c !== 'all').map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* شبكة العناصر */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredItems.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            <Package size={48} className="mx-auto mb-4 opacity-50" />
            <p>لا توجد عناصر في المستودع</p>
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-xl shadow-sm border p-4 ${
                item.quantity <= item.minQuantity ? 'border-red-300 bg-red-50' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-xs text-gray-400 font-mono">{item.itemCode}</p>
                  <h3 className="font-semibold text-gray-900">{item.name}</h3>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleOpenModal(item)}
                    className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {item.description && (
                <p className="text-sm text-gray-500 mb-3">{item.description}</p>
              )}

              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-500">الكمية:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleQuantityUpdate(item.id, -1)}
                    className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg font-bold"
                  >
                    -
                  </button>
                  <span className={`font-bold text-lg ${
                    item.quantity <= item.minQuantity ? 'text-red-600' : 'text-gray-900'
                  }`}>
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => handleQuantityUpdate(item.id, 1)}
                    className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-lg font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">السعر:</span>
                <span className="font-semibold text-gray-900">
                  {item.unitPrice.toLocaleString()} ر.س
                </span>
              </div>

              {item.category && (
                <div className="mt-3 pt-3 border-t">
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                    {item.category}
                  </span>
                  {item.location && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs mr-2">
                      {item.location}
                    </span>
                  )}
                </div>
              )}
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
    </div>
  );
};

export default WarehousePage;
