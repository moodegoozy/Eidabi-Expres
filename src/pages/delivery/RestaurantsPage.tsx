import React, { useState } from 'react';
import { Plus, Edit, Trash2, UtensilsCrossed, ShoppingCart, Phone, MapPin } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Restaurant } from '../../types';
import { restaurantsService } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlertDialog from '../../components/common/AlertDialog';
import { useDialog } from '../../hooks/useDialog';

const RestaurantsPage: React.FC = () => {
  const { restaurants, refreshRestaurants } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'restaurant' | 'grocery'>('all');
  const [loading, setLoading] = useState(false);
  const { alertState, showAlert, hideAlert, confirmState, showConfirm, hideConfirm, handleConfirm } = useDialog();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    category: 'restaurant' as 'restaurant' | 'grocery',
    isActive: true
  });

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      address: '',
      category: 'restaurant',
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
          await restaurantsService.delete(id);
          await refreshRestaurants();
        } catch (error) {
          console.error('Error deleting restaurant:', error);
          showAlert({ message: 'حدث خطأ أثناء الحذف', type: 'error' });
        }
      }
    );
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
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-emerald-700 via-green-700 to-teal-700 rounded-2xl p-6 shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-600/20 via-green-600/20 to-teal-600/20 backdrop-blur-3xl"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-green-500 to-teal-500"></div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-green-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-emerald-500/30">
              <UtensilsCrossed className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-white mb-2">المطاعم والمحلات</h1>
              <p className="text-emerald-200 text-lg font-semibold">
                إدارة شبكة التوصيل - {filteredRestaurants.length} من {restaurants.length}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => handleOpenModal()}
            className="group relative flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white rounded-2xl font-black text-lg shadow-2xl shadow-orange-500/50 transition-all duration-500 hover:scale-105 hover:shadow-orange-500/70 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-400 via-red-400 to-pink-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <Plus size={24} className="relative z-10 transition-transform duration-500 group-hover:rotate-180" />
            <span className="relative z-10">إضافة مطعم</span>
            <div className="absolute top-0 left-0 w-full h-full bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 skew-x-12"></div>
          </button>
        </div>
      </div>

      {/* إحصائيات سريعة فخمة */}
      <div className="grid grid-cols-3 gap-6">
        <button
          onClick={() => setCategoryFilter('all')}
          className={`group relative rounded-2xl p-6 transition-all duration-300 ${
            categoryFilter === 'all' 
              ? 'bg-gradient-to-br from-gray-800 to-black text-white shadow-2xl shadow-gray-500/50' 
              : 'bg-white hover:bg-gray-50 border-2 border-gray-200 shadow-xl hover:shadow-2xl'
          }`}
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gray-500 to-gray-700"></div>
          <div className="text-center">
            <p className="text-4xl font-black mb-2">{restaurants.length}</p>
            <p className="text-lg font-bold opacity-75">🏢 الكل</p>
          </div>
        </button>
        
        <button
          onClick={() => setCategoryFilter('restaurant')}
          className={`group relative rounded-2xl p-6 transition-all duration-300 ${
            categoryFilter === 'restaurant' 
              ? 'bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-2xl shadow-orange-500/50' 
              : 'bg-white hover:bg-orange-50 border-2 border-orange-200 shadow-xl hover:shadow-2xl'
          }`}
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-500"></div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <UtensilsCrossed size={32} className={categoryFilter === 'restaurant' ? 'text-white' : 'text-orange-500'} />
              <span className="text-4xl font-black">{restaurantCount}</span>
            </div>
            <p className="text-lg font-bold opacity-75">🍽️ مطاعم</p>
          </div>
        </button>
        
        <button
          onClick={() => setCategoryFilter('grocery')}
          className={`group relative rounded-2xl p-6 transition-all duration-300 ${
            categoryFilter === 'grocery' 
              ? 'bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-2xl shadow-blue-500/50' 
              : 'bg-white hover:bg-blue-50 border-2 border-blue-200 shadow-xl hover:shadow-2xl'
          }`}
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-2">
              <ShoppingCart size={32} className={categoryFilter === 'grocery' ? 'text-white' : 'text-blue-500'} />
              <span className="text-4xl font-black">{groceryCount}</span>
            </div>
            <p className="text-lg font-bold opacity-75">🏪 تموينات</p>
          </div>
        </button>
      </div>

      {/* قائمة المطاعم والتموينات الفخمة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRestaurants.length === 0 ? (
          <div className="col-span-full">
            <div className="bg-white rounded-3xl shadow-xl p-16 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl mx-auto mb-6 flex items-center justify-center">
                <UtensilsCrossed className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-black text-gray-500 mb-2">لا توجد مطاعم</h3>
              <p className="text-gray-400 font-bold">ابدأ بإضافة مطعم أو محل جديد</p>
            </div>
          </div>
        ) : (
          filteredRestaurants.map((restaurant) => (
            <div
              key={restaurant.id}
              className={`group relative bg-white rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 ${
                !restaurant.isActive ? 'opacity-60 grayscale' : ''
              }`}
            >
              {/* شريط علوي ملون */}
              <div className={`absolute top-0 left-0 right-0 h-1 ${
                restaurant.category === 'restaurant'
                  ? 'bg-gradient-to-r from-orange-500 to-red-500'
                  : 'bg-gradient-to-r from-blue-500 to-cyan-500'
              }`}></div>
              
              {/* حالة النشاط */}
              <div className={`absolute top-4 right-4 w-4 h-4 rounded-full shadow-lg ${
                restaurant.isActive ? 'bg-green-500' : 'bg-red-500'
              }`}></div>

              <div className="p-8">
                {/* الأيقونة والعنوان */}
                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg ${
                    restaurant.category === 'restaurant'
                      ? 'bg-gradient-to-br from-orange-500 to-red-600'
                      : 'bg-gradient-to-br from-blue-500 to-cyan-600'
                  }`}>
                    {restaurant.category === 'restaurant' ? (
                      <UtensilsCrossed className="w-8 h-8 text-white" />
                    ) : (
                      <ShoppingCart className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-black text-gray-800 mb-1 group-hover:text-emerald-600 transition-colors duration-300">
                      {restaurant.name}
                    </h3>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                      restaurant.category === 'restaurant'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {restaurant.category === 'restaurant' ? '🍽️ مطعم' : '🏪 تموينات'}
                    </span>
                  </div>
                </div>

                {/* معلومات التواصل */}
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <Phone className="w-5 h-5 text-gray-500" />
                    <span className="font-mono font-bold text-gray-700">{restaurant.phone}</span>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                    <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                    <span className="font-bold text-gray-700 text-sm leading-relaxed">{restaurant.address}</span>
                  </div>
                </div>

                {/* أزرار الإجراءات */}
                <div className="flex items-center justify-between gap-3">
                  <button
                    onClick={() => handleToggleActive(restaurant.id, restaurant.isActive)}
                    className={`flex-1 py-3 px-4 rounded-xl font-black text-sm transition-all duration-300 ${
                      restaurant.isActive
                        ? 'bg-red-100 text-red-700 hover:bg-red-200 hover:scale-105'
                        : 'bg-green-100 text-green-700 hover:bg-green-200 hover:scale-105'
                    }`}
                  >
                    {restaurant.isActive ? '❌ إيقاف' : '✅ تفعيل'}
                  </button>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleOpenModal(restaurant)}
                      className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg hover:shadow-amber-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                    >
                      <Edit size={18} />
                    </button>
                    
                    <button
                      onClick={() => handleDelete(restaurant.id)}
                      className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* نموذج إضافة/تعديل فخم */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={selectedRestaurant ? 'تعديل المطعم' : 'إضافة مطعم جديد'}
      >
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* اختيار النوع */}
          <div className="relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl p-6 border-2 border-purple-200/50">
              <h3 className="font-black text-xl text-purple-800 mb-6 flex items-center gap-3">
                <span className="text-2xl">🏢</span>
                نوع الخدمة
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <label className={`group cursor-pointer p-6 rounded-2xl border-2 transition-all duration-300 ${
                  formData.category === 'restaurant'
                    ? 'border-orange-500 bg-orange-100 shadow-lg shadow-orange-500/20'
                    : 'border-gray-300 bg-white hover:border-orange-300'
                }`}>
                  <input
                    type="radio"
                    name="category"
                    value="restaurant"
                    checked={formData.category === 'restaurant'}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as 'restaurant' | 'grocery' })}
                    className="sr-only"
                  />
                  <div className="text-center">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                      formData.category === 'restaurant'
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 text-gray-400 group-hover:bg-orange-100 group-hover:text-orange-500'
                    }`}>
                      <UtensilsCrossed className="w-8 h-8" />
                    </div>
                    <h4 className={`text-lg font-black mb-2 ${
                      formData.category === 'restaurant' ? 'text-orange-700' : 'text-gray-700'
                    }`}>
                      🍽️ مطعم
                    </h4>
                    <p className="text-sm font-bold text-gray-600">وجبات وطعام جاهز</p>
                  </div>
                </label>
                
                <label className={`group cursor-pointer p-6 rounded-2xl border-2 transition-all duration-300 ${
                  formData.category === 'grocery'
                    ? 'border-blue-500 bg-blue-100 shadow-lg shadow-blue-500/20'
                    : 'border-gray-300 bg-white hover:border-blue-300'
                }`}>
                  <input
                    type="radio"
                    name="category"
                    value="grocery"
                    checked={formData.category === 'grocery'}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as 'restaurant' | 'grocery' })}
                    className="sr-only"
                  />
                  <div className="text-center">
                    <div className={`w-16 h-16 mx-auto mb-4 rounded-2xl flex items-center justify-center ${
                      formData.category === 'grocery'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-400 group-hover:bg-blue-100 group-hover:text-blue-500'
                    }`}>
                      <ShoppingCart className="w-8 h-8" />
                    </div>
                    <h4 className={`text-lg font-black mb-2 ${
                      formData.category === 'grocery' ? 'text-blue-700' : 'text-gray-700'
                    }`}>
                      🏪 تموينات
                    </h4>
                    <p className="text-sm font-bold text-gray-600">مواد غذائية ومنزلية</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* معلومات المطعم */}
          <div className="relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"></div>
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl p-6 border-2 border-emerald-200/50">
              <h3 className="font-black text-xl text-emerald-800 mb-6 flex items-center gap-3">
                <span className="text-2xl">📝</span>
                معلومات أساسية
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="block text-sm font-black text-emerald-800">اسم المطعم/المحل ⭐</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-bold transition-all duration-300"
                    placeholder="أدخل اسم المطعم أو المحل"
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="block text-sm font-black text-emerald-800">رقم الهاتف ⭐</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-bold font-mono transition-all duration-300"
                    placeholder="05xxxxxxxx"
                  />
                </div>
                
                <div className="md:col-span-2 space-y-3">
                  <label className="block text-sm font-black text-emerald-800">العنوان ⭐</label>
                  <textarea
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-3 bg-white/80 border-2 border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-bold transition-all duration-300 resize-none"
                    rows={3}
                    placeholder="أدخل عنوان المطعم أو المحل بالتفصيل..."
                  />
                </div>
              </div>
            </div>
          </div>

          {/* حالة النشاط */}
          <div className="relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"></div>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-3xl p-6 border-2 border-blue-200/50">
              <h3 className="font-black text-xl text-blue-800 mb-6 flex items-center gap-3">
                <span className="text-2xl">⚡</span>
                حالة النشاط
              </h3>
              
              <div className="flex items-center gap-6">
                <label className={`flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
                  formData.isActive 
                    ? 'bg-green-100 border-2 border-green-500 shadow-lg'
                    : 'bg-white border-2 border-gray-300 hover:border-green-300'
                }`}>
                  <input
                    type="radio"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={() => setFormData({ ...formData, isActive: true })}
                    className="sr-only"
                  />
                  <div className={`w-6 h-6 rounded-full ${
                    formData.isActive ? 'bg-green-500' : 'bg-gray-300'
                  }`}>
                    {formData.isActive && <span className="block w-full h-full rounded-full bg-white scale-50"></span>}
                  </div>
                  <span className={`font-black text-lg ${
                    formData.isActive ? 'text-green-700' : 'text-gray-600'
                  }`}>
                    ✅ نشط
                  </span>
                </label>
                
                <label className={`flex items-center gap-3 p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
                  !formData.isActive 
                    ? 'bg-red-100 border-2 border-red-500 shadow-lg'
                    : 'bg-white border-2 border-gray-300 hover:border-red-300'
                }`}>
                  <input
                    type="radio"
                    name="isActive"
                    checked={!formData.isActive}
                    onChange={() => setFormData({ ...formData, isActive: false })}
                    className="sr-only"
                  />
                  <div className={`w-6 h-6 rounded-full ${
                    !formData.isActive ? 'bg-red-500' : 'bg-gray-300'
                  }`}>
                    {!formData.isActive && <span className="block w-full h-full rounded-full bg-white scale-50"></span>}
                  </div>
                  <span className={`font-black text-lg ${
                    !formData.isActive ? 'text-red-700' : 'text-gray-600'
                  }`}>
                    ❌ غير نشط
                  </span>
                </label>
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
              className="group relative px-12 py-3 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600 text-white rounded-xl font-bold text-lg shadow-2xl shadow-emerald-500/30 hover:shadow-emerald-500/40 transition-all duration-500 hover:scale-105 disabled:opacity-50"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 rounded-xl blur-lg opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>
              <div className="relative flex items-center gap-3">
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <span>{selectedRestaurant ? '✏️ تحديث المطعم' : '➕ إضافة المطعم'}</span>
                  </>
                )}
              </div>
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

export default RestaurantsPage;
