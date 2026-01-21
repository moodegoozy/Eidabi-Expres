import React, { useState } from 'react';
import { Plus, TrendingUp, DollarSign } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { transactionsService } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const DeliveryFinancesPage: React.FC = () => {
  const { transactions, deliveryOrders, restaurants, refreshTransactions } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    type: 'income' as 'income' | 'expense',
    category: '',
    amount: 0,
    description: ''
  });

  // تصفية معاملات التوصيل فقط
  const deliveryTransactions = transactions.filter(t => t.section === 'delivery');

  // حساب الإحصائيات
  const totalDeliveryFees = deliveryOrders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => sum + o.deliveryFee, 0);

  const totalCommissions = deliveryOrders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => {
      const restaurant = restaurants.find(r => r.id === o.restaurantId);
      if (restaurant) {
        return sum + (o.subtotal * restaurant.commissionRate / 100);
      }
      return sum;
    }, 0);

  const totalIncome = deliveryTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0) + totalDeliveryFees + totalCommissions;

  const totalExpenses = deliveryTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpenses;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await transactionsService.create({
        ...formData,
        section: 'delivery',
        createdAt: new Date()
      });
      await refreshTransactions();
      setIsModalOpen(false);
      setFormData({ type: 'income', category: '', amount: 0, description: '' });
    } catch (error) {
      console.error('Error saving transaction:', error);
      alert('حدث خطأ أثناء حفظ المعاملة');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('هل أنت متأكد من حذف هذه المعاملة؟')) return;

    try {
      await transactionsService.delete(id);
      await refreshTransactions();
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const incomeCategories = ['رسوم توصيل', 'عمولات', 'إيرادات أخرى'];
  const expenseCategories = ['رواتب سائقين', 'وقود', 'صيانة مركبات', 'تسويق', 'أخرى'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">الحسابات المالية - التوصيل</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus size={20} />
          <span>إضافة معاملة</span>
        </button>
      </div>

      {/* الإحصائيات المالية */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">رسوم التوصيل</p>
              <p className="text-xl font-bold text-blue-600">
                {totalDeliveryFees.toLocaleString()} ر.س
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
              <DollarSign size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">العمولات</p>
              <p className="text-xl font-bold text-purple-600">
                {totalCommissions.toLocaleString()} ر.س
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600">
              <TrendingUp size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">إجمالي الإيرادات</p>
              <p className="text-xl font-bold text-green-600">
                {totalIncome.toLocaleString()} ر.س
              </p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center text-green-600">
              <TrendingUp size={20} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 mb-1">صافي الربح</p>
              <p className={`text-xl font-bold ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {netProfit.toLocaleString()} ر.س
              </p>
            </div>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
              netProfit >= 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
            }`}>
              <DollarSign size={20} />
            </div>
          </div>
        </div>
      </div>

      {/* إحصائيات المطاعم */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">العمولات حسب المطعم</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المطعم</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">عدد الطلبات</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">إجمالي المبيعات</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">نسبة العمولة</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">العمولة</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {restaurants.map((restaurant) => {
                const restaurantOrders = deliveryOrders.filter(
                  o => o.restaurantId === restaurant.id && o.status === 'delivered'
                );
                const totalSales = restaurantOrders.reduce((sum, o) => sum + o.subtotal, 0);
                const commission = totalSales * restaurant.commissionRate / 100;

                return (
                  <tr key={restaurant.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">
                      {restaurant.name}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {restaurantOrders.length}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {totalSales.toLocaleString()} ر.س
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {restaurant.commissionRate}%
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-green-600">
                      {commission.toLocaleString()} ر.س
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* جدول المعاملات */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">سجل المعاملات</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">النوع</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الفئة</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الوصف</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المبلغ</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">التاريخ</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {deliveryTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                    لا توجد معاملات مالية بعد
                  </td>
                </tr>
              ) : (
                deliveryTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        transaction.type === 'income'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {transaction.type === 'income' ? 'إيراد' : 'مصروف'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {transaction.category}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">
                      {transaction.description}
                    </td>
                    <td className={`px-4 py-3 text-sm font-semibold ${
                      transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}
                      {transaction.amount.toLocaleString()} ر.س
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {format(new Date(transaction.createdAt), 'dd/MM/yyyy HH:mm', { locale: ar })}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(transaction.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        حذف
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* نموذج إضافة معاملة */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setFormData({ type: 'income', category: '', amount: 0, description: '' });
        }}
        title="إضافة معاملة مالية"
        size="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">نوع المعاملة</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="type"
                  value="income"
                  checked={formData.type === 'income'}
                  onChange={() => setFormData({ ...formData, type: 'income', category: '' })}
                  className="text-green-600"
                />
                <span className="text-green-600 font-medium">إيراد</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="type"
                  value="expense"
                  checked={formData.type === 'expense'}
                  onChange={() => setFormData({ ...formData, type: 'expense', category: '' })}
                  className="text-red-600"
                />
                <span className="text-red-600 font-medium">مصروف</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الفئة</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            >
              <option value="">اختر الفئة</option>
              {(formData.type === 'income' ? incomeCategories : expenseCategories).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المبلغ (ر.س)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الوصف</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'جاري الحفظ...' : 'إضافة'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DeliveryFinancesPage;
