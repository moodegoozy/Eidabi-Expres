import React, { useState } from 'react';
import { Plus, Edit, Trash2, UtensilsCrossed, ShoppingCart, Phone, MapPin } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Restaurant } from '../../types';
import { restaurantsService } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';

const RestaurantsPage: React.FC = () => {
  const { restaurants, refreshRestaurants } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'restaurant' | 'grocery'>('all');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    category: 'restaurant' as 'restaurant' | 'grocery',
    commissionRate: 10,
    isActive: true
  });

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      address: '',
      category: 'restaurant',
      commissionRate: 10,
      isActive: true
    });
    setSelectedRestaurant(null);
  };

  const handleOpenModal = (restaurant?: Restaurant) => {
    if (restaurant) {
      setSelectedRestaurant(restaurant);
      setFormData({
        name: restaurant.name,
        phone: restaurant.phone,
        address: restaurant.address,
        category: restaurant.category,
        commissionRate: restaurant.commissionRate,
        isActive: restaurant.isActive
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
      if (selectedRestaurant) {
        await restaurantsService.update(selectedRestaurant.id, formData);
      } else {
        await restaurantsService.create({
          ...formData,
          createdAt: new Date()
        });
      }
      await refreshRestaurants();
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('Error saving restaurant:', error);
      alert('حدث خطأ أثناء الحفظ');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;

    try {
      await restaurantsService.delete(id);
      await refreshRestaurants();
    } catch (error) {
      console.error('Error deleting restaurant:', error);
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await restaurantsService.update(id, { isActive: !isActive });
      await refreshRestaurants();
    } catch (error) {
      console.error('Error updating restaurant:', error);
    }
  };

  const filteredRestaurants = restaurants.filter(r => {
    if (categoryFilter === 'all') return true;
    return r.category === categoryFilter;
  });

  const restaurantCount = restaurants.filter(r => r.category === 'restaurant').length;
  const groceryCount = restaurants.filter(r => r.category === 'grocery').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">المطاعم والتموينات</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={20} />
          <span>إضافة جديد</span>
        </button>
      </div>

      {/* إحصائيات سريعة */}
      <div className="grid grid-cols-3 gap-4">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`p-4 rounded-xl border transition-all ${
            categoryFilter === 'all' ? 'bg-gray-900 text-white border-gray-900' : 'bg-white hover:bg-gray-50'
          }`}
        >
          <p className="text-2xl font-bold">{restaurants.length}</p>
          <p className="text-sm opacity-75">الكل</p>
        </button>
        <button
          onClick={() => setCategoryFilter('restaurant')}
          className={`p-4 rounded-xl border transition-all ${
            categoryFilter === 'restaurant' ? 'bg-orange-500 text-white border-orange-500' : 'bg-white hover:bg-gray-50'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <UtensilsCrossed size={20} />
            <span className="text-2xl font-bold">{restaurantCount}</span>
          </div>
          <p className="text-sm opacity-75">مطاعم</p>
        </button>
        <button
          onClick={() => setCategoryFilter('grocery')}
          className={`p-4 rounded-xl border transition-all ${
            categoryFilter === 'grocery' ? 'bg-blue-500 text-white border-blue-500' : 'bg-white hover:bg-gray-50'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <ShoppingCart size={20} />
            <span className="text-2xl font-bold">{groceryCount}</span>
          </div>
          <p className="text-sm opacity-75">تموينات</p>
        </button>
      </div>

      {/* قائمة المطاعم والتموينات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRestaurants.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            <UtensilsCrossed size={48} className="mx-auto mb-4 opacity-50" />
            <p>لا توجد بيانات</p>
          </div>
        ) : (
          filteredRestaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className={`bg-white rounded-xl shadow-sm border p-4 ${
                !restaurant.isActive ? 'opacity-60' : ''
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    restaurant.category === 'restaurant'
                      ? 'bg-orange-100 text-orange-600'
                      : 'bg-blue-100 text-blue-600'
                  }`}>
                    {restaurant.category === 'restaurant' ? (
                      <UtensilsCrossed size={24} />
                    ) : (
                      <ShoppingCart size={24} />
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{restaurant.name}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      restaurant.category === 'restaurant'
                        ? 'bg-orange-100 text-orange-600'
                        : 'bg-blue-100 text-blue-600'
                    }`}>
                      {restaurant.category === 'restaurant' ? 'مطعم' : 'تموينات'}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => handleOpenModal(restaurant)}
                    className="p-1 text-green-600 hover:bg-green-50 rounded"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(restaurant.id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Phone size={14} />
                  <span>{restaurant.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} />
                  <span>{restaurant.address}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-500">نسبة العمولة</span>
                  <p className="font-semibold text-green-600">{restaurant.commissionRate}%</p>
                </div>
                <button
                  onClick={() => handleToggleActive(restaurant.id, restaurant.isActive)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    restaurant.isActive
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {restaurant.isActive ? 'نشط' : 'غير نشط'}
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
        title={selectedRestaurant ? 'تعديل البيانات' : 'إضافة جديد'}
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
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

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">العنوان</label>
            <textarea
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">النوع</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              >
                <option value="restaurant">مطعم</option>
                <option value="grocery">تموينات</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نسبة العمولة (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                required
                value={formData.commissionRate}
                onChange={(e) => setFormData({ ...formData, commissionRate: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="w-5 h-5 text-green-600 rounded"
            />
            <span>نشط</span>
          </label>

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
              {loading ? 'جاري الحفظ...' : selectedRestaurant ? 'تحديث' : 'إضافة'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RestaurantsPage;
