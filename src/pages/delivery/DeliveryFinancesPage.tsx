import React, { useState, useEffect } from 'react';
import { Plus, TrendingUp, TrendingDown, Wallet, PiggyBank, Receipt, Users, Sparkles, Crown, ArrowUpRight, ArrowDownRight, Trash2 } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { transactionsService } from '../../services/firebaseService';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlertDialog from '../../components/common/AlertDialog';
import { useDialog } from '../../hooks/useDialog';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const DeliveryFinancesPage: React.FC = () => {
  const { transactions, deliveryOrders, drivers, refreshTransactions, refreshDeliveryOrders } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { alertState, showAlert, hideAlert, confirmState, showConfirm, hideConfirm, handleConfirm } = useDialog();

  const [formData, setFormData] = useState({
    type: 'income' as 'income' | 'expense',
    category: '',
    amount: 0,
    description: ''
  });

  // تصفية معاملات التوصيل فقط
  const deliveryTransactions = transactions.filter(t => t.section === 'delivery');

  // حساب الإحصائيات
  // حساب رسوم التوصيل من الطلبات المدفوعة فقط
  const totalDeliveryFees = deliveryOrders
    .filter(o => o.paymentStatus === 'paid')
    .reduce((sum, o) => sum + o.deliveryFee, 0);

  // حساب عمولات المندوبين (من الطلبات المدفوعة فقط)
  const totalDriverCommissions = deliveryOrders
    .filter(o => o.paymentStatus === 'paid')
    .reduce((sum, o) => {
      const driver = drivers.find(d => d.id === o.driverId);
      if (driver) {
        return sum + (o.deliveryFee * (driver.commissionRate || 0) / 100);
      }
      return sum;
    }, 0);

  const totalIncome = deliveryTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0) + totalDeliveryFees;

  const totalExpenses = deliveryTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0) + totalDriverCommissions;

  const netProfit = totalIncome - totalExpenses;

  // تحديث البيانات عند تحميل الصفحة
  useEffect(() => {
    refreshDeliveryOrders();
    refreshTransactions();
  }, [refreshDeliveryOrders, refreshTransactions]);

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
      showAlert({ message: 'حدث خطأ أثناء حفظ المعاملة', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    showConfirm(
      {
        title: 'تأكيد الحذف',
        message: 'هل أنت متأكد من حذف هذه المعاملة؟\n\nلا يمكن التراجع عن هذا الإجراء.',
        confirmText: 'حذف',
        cancelText: 'إلغاء',
        type: 'danger'
      },
      async () => {
        try {
          await transactionsService.delete(id);
          await refreshTransactions();
        } catch (error) {
          console.error('Error deleting transaction:', error);
          showAlert({ message: 'حدث خطأ أثناء حذف المعاملة', type: 'error' });
        }
      }
    );
  };

  const incomeCategories = ['رسوم توصيل', 'عمولات', 'إيرادات أخرى'];
  const expenseCategories = ['رواتب سائقين', 'وقود', 'صيانة مركبات', 'تسويق', 'أخرى'];

  return (
    <div className="space-y-8">
      {/* الهيدر الفخم */}
      <div className="relative bg-gradient-to-l from-green-600 via-emerald-600 to-teal-700 rounded-2xl p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10 rounded-2xl"></div>
        <div className="absolute top-0 left-0 w-40 h-40 bg-white/10 rounded-full -translate-x-20 -translate-y-20 blur-2xl"></div>
        <div className="absolute bottom-0 right-0 w-60 h-60 bg-white/10 rounded-full translate-x-20 translate-y-20 blur-3xl"></div>
        
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Wallet size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-1">الحسابات المالية</h1>
              <p className="text-white/80">إدارة شاملة للإيرادات والمصروفات</p>
            </div>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-6 py-3 bg-white text-green-700 rounded-xl hover:bg-green-50 transition-all shadow-lg hover:shadow-xl font-semibold"
          >
            <Plus size={20} />
            <span>إضافة معاملة</span>
          </button>
        </div>
      </div>

      {/* الإحصائيات المالية - بطاقات فخمة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* رسوم التوصيل */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
                <Receipt size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-sm font-medium">
                <ArrowUpRight size={14} />
                <span>رسوم</span>
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-l from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-1">
              {totalDeliveryFees.toLocaleString()}
            </p>
            <p className="text-gray-500 font-medium">رسوم التوصيل (ر.س)</p>
          </div>
        </div>

        {/* عمولات المندوبين */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-violet-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform">
                <Users size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-purple-600 bg-purple-50 px-3 py-1 rounded-full text-sm font-medium">
                <Crown size={14} />
                <span>عمولات</span>
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-l from-purple-600 to-violet-600 bg-clip-text text-transparent mb-1">
              {totalDriverCommissions.toLocaleString()}
            </p>
            <p className="text-gray-500 font-medium">عمولات المندوبين (ر.س)</p>
          </div>
        </div>

        {/* إجمالي الإيرادات */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-green-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform">
                <TrendingUp size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-sm font-medium">
                <Sparkles size={14} />
                <span>إيرادات</span>
              </div>
            </div>
            <p className="text-3xl font-bold bg-gradient-to-l from-emerald-600 to-green-600 bg-clip-text text-transparent mb-1">
              {totalIncome.toLocaleString()}
            </p>
            <p className="text-gray-500 font-medium">إجمالي الإيرادات (ر.س)</p>
          </div>
        </div>

        {/* صافي الربح */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity ${
            netProfit >= 0 ? 'bg-gradient-to-br from-amber-500/5 to-orange-500/5' : 'bg-gradient-to-br from-red-500/5 to-rose-500/5'
          }`}></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform ${
                netProfit >= 0 
                  ? 'bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-500/30' 
                  : 'bg-gradient-to-br from-red-500 to-rose-600 shadow-red-500/30'
              }`}>
                <PiggyBank size={26} className="text-white" />
              </div>
              <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${
                netProfit >= 0 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50'
              }`}>
                {netProfit >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                <span>{netProfit >= 0 ? 'ربح' : 'خسارة'}</span>
              </div>
            </div>
            <p className={`text-3xl font-bold bg-clip-text text-transparent mb-1 ${
              netProfit >= 0 
                ? 'bg-gradient-to-l from-amber-600 to-orange-600' 
                : 'bg-gradient-to-l from-red-600 to-rose-600'
            }`}>
              {netProfit.toLocaleString()}
            </p>
            <p className="text-gray-500 font-medium">صافي الربح (ر.س)</p>
          </div>
        </div>
      </div>

      {/* إحصائيات المندوبين */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center">
              <Users size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">عمولات المندوبين</h2>
              <p className="text-sm text-gray-500">تفاصيل العمولات المستحقة لكل مندوب</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-l from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">المندوب</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">عدد التوصيلات</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">إجمالي رسوم التوصيل</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">نسبة العمولة</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">العمولة المستحقة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {drivers.map((driver) => {
                const driverOrders = deliveryOrders.filter(
                  o => o.driverId === driver.id && o.status === 'delivered'
                );
                const totalDeliveryFeesForDriver = driverOrders.reduce((sum, o) => sum + o.deliveryFee, 0);
                const commission = totalDeliveryFeesForDriver * (driver.commissionRate || 0) / 100;

                return (
                  <tr key={driver.id} className="hover:bg-gradient-to-l hover:from-gray-50 hover:to-white transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">
                          {driver.name.charAt(0)}
                        </div>
                        <span className="font-semibold text-gray-800">{driver.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg font-semibold">
                        {driverOrders.length}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-gray-800">{totalDeliveryFeesForDriver.toLocaleString()}</span>
                      <span className="text-gray-400 text-sm mr-1">ر.س</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1.5 bg-purple-50 text-purple-700 rounded-lg font-semibold">
                        {driver.commissionRate || 0}%
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-emerald-600 text-lg">{commission.toLocaleString()}</span>
                      <span className="text-gray-400 text-sm mr-1">ر.س</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* جدول المعاملات */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
              <Receipt size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">سجل المعاملات</h2>
              <p className="text-sm text-gray-500">جميع المعاملات المالية</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-l from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">النوع</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">الفئة</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">الوصف</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">المبلغ</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">التاريخ</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {deliveryTransactions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <Receipt size={32} className="text-gray-400" />
                      </div>
                      <p className="text-gray-500 font-medium">لا توجد معاملات مالية بعد</p>
                      <button
                        onClick={() => setIsModalOpen(true)}
                        className="text-green-600 hover:text-green-700 font-semibold flex items-center gap-1"
                      >
                        <Plus size={16} />
                        إضافة معاملة جديدة
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                deliveryTransactions.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-gradient-to-l hover:from-gray-50 hover:to-white transition-colors">
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                        transaction.type === 'income'
                          ? 'bg-gradient-to-l from-emerald-100 to-green-100 text-emerald-700'
                          : 'bg-gradient-to-l from-red-100 to-rose-100 text-red-700'
                      }`}>
                        {transaction.type === 'income' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {transaction.type === 'income' ? 'إيراد' : 'مصروف'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg font-medium text-sm">
                        {transaction.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700 max-w-xs truncate">
                      {transaction.description}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-bold text-lg ${
                        transaction.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}
                        {transaction.amount.toLocaleString()}
                      </span>
                      <span className="text-gray-400 text-sm mr-1">ر.س</span>
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {format(new Date(transaction.createdAt), 'dd/MM/yyyy HH:mm', { locale: ar })}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleDelete(transaction.id)}
                        className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={18} />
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
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">نوع المعاملة</label>
            <div className="flex gap-4">
              <label className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl cursor-pointer border-2 transition-all ${
                formData.type === 'income' 
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  name="type"
                  value="income"
                  checked={formData.type === 'income'}
                  onChange={() => setFormData({ ...formData, type: 'income', category: '' })}
                  className="hidden"
                />
                <ArrowUpRight size={20} />
                <span className="font-semibold">إيراد</span>
              </label>
              <label className={`flex-1 flex items-center justify-center gap-2 p-4 rounded-xl cursor-pointer border-2 transition-all ${
                formData.type === 'expense' 
                  ? 'border-red-500 bg-red-50 text-red-700' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="radio"
                  name="type"
                  value="expense"
                  checked={formData.type === 'expense'}
                  onChange={() => setFormData({ ...formData, type: 'expense', category: '' })}
                  className="hidden"
                />
                <ArrowDownRight size={20} />
                <span className="font-semibold">مصروف</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">الفئة</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
            >
              <option value="">اختر الفئة</option>
              {(formData.type === 'income' ? incomeCategories : expenseCategories).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">المبلغ (ر.س)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: parseFloat(e.target.value) || 0 })}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">الوصف</label>
            <textarea
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all resize-none"
              rows={3}
              placeholder="أدخل وصف المعاملة..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-6 py-3 text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors font-semibold"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-gradient-to-l from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all shadow-lg shadow-green-500/30 font-semibold disabled:opacity-50"
            >
              {loading ? 'جاري الحفظ...' : 'إضافة المعاملة'}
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

export default DeliveryFinancesPage;
