import React from 'react';
import { ShoppingBag, Truck, DollarSign, Calendar, TrendingUp, Award, Store, Users, ChartBar, Target, Sparkles, Crown, Star, PiggyBank, TrendingDown } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ar } from 'date-fns/locale';

const DeliveryReportsPage: React.FC = () => {
  const { deliveryOrders, restaurants, drivers, transactions } = useApp();

  // إحصائيات الشهر الحالي
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const monthlyOrders = deliveryOrders.filter(o =>
    isWithinInterval(new Date(o.createdAt), { start: monthStart, end: monthEnd })
  );

  const monthlyDelivered = monthlyOrders.filter(o => o.status === 'delivered').length;

  const monthlyDeliveryFees = monthlyOrders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => sum + o.deliveryFee, 0);

  const monthlyTotalSales = monthlyOrders
    .filter(o => o.status === 'delivered')
    .reduce((sum, o) => sum + o.total, 0);

  // حساب الملخص المالي
  const deliveryTransactions = transactions.filter(t => t.section === 'delivery');
  
  // الإيرادات من مصدرين:
  // 1. المعاملات اليدوية (transactions)
  const transactionsIncome = deliveryTransactions
    .filter(t => t.type === 'income' && isWithinInterval(new Date(t.createdAt), { start: monthStart, end: monthEnd }))
    .reduce((sum, t) => sum + t.amount, 0);
  
  // 2. إيرادات من رسوم التوصيل (deliveryOrders)
  const deliveryFeesRevenue = monthlyDeliveryFees;
  
  // إجمالي الإيرادات = معاملات + رسوم توصيل
  const monthlyIncome = transactionsIncome + deliveryFeesRevenue;
  
  const monthlyExpenses = deliveryTransactions
    .filter(t => t.type === 'expense' && isWithinInterval(new Date(t.createdAt), { start: monthStart, end: monthEnd }))
    .reduce((sum, t) => sum + t.amount, 0);
  
  const monthlyProfit = monthlyIncome - monthlyExpenses;

  // إحصائيات الحالات
  const statusStats = [
    { status: 'تم التوصيل', count: deliveryOrders.filter(o => o.status === 'delivered').length, color: 'from-emerald-500 to-green-600', bg: 'bg-emerald-500' },
    { status: 'في الطريق', count: deliveryOrders.filter(o => o.status === 'in_transit').length, color: 'from-blue-500 to-cyan-600', bg: 'bg-blue-500' },
    { status: 'جاهز', count: deliveryOrders.filter(o => o.status === 'ready').length, color: 'from-purple-500 to-violet-600', bg: 'bg-purple-500' },
    { status: 'قيد التحضير', count: deliveryOrders.filter(o => o.status === 'preparing').length, color: 'from-amber-500 to-yellow-600', bg: 'bg-amber-500' },
    { status: 'في الانتظار', count: deliveryOrders.filter(o => o.status === 'pending').length, color: 'from-orange-500 to-amber-600', bg: 'bg-orange-500' },
    { status: 'ملغي', count: deliveryOrders.filter(o => o.status === 'cancelled').length, color: 'from-red-500 to-rose-600', bg: 'bg-red-500' },
  ];

  const totalOrders = deliveryOrders.length;
  const successRate = totalOrders > 0 ? Math.round((statusStats[0].count / totalOrders) * 100) : 0;

  // أداء المطاعم
  const restaurantPerformance = restaurants.map(restaurant => {
    const orders = deliveryOrders.filter(o => o.restaurantId === restaurant.id);
    const delivered = orders.filter(o => o.status === 'delivered').length;
    const cancelled = orders.filter(o => o.status === 'cancelled').length;
    const totalSales = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.subtotal, 0);

    return {
      ...restaurant,
      ordersCount: orders.length,
      deliveredCount: delivered,
      cancelledCount: cancelled,
      totalSales,
      successRate: orders.length > 0 ? Math.round((delivered / orders.length) * 100) : 0
    };
  }).sort((a, b) => b.ordersCount - a.ordersCount);

  // أداء السائقين
  const driverPerformance = drivers.map(driver => {
    const orders = deliveryOrders.filter(o => o.driverId === driver.id);
    const delivered = orders.filter(o => o.status === 'delivered').length;
    const totalDeliveryFees = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.deliveryFee, 0);

    return {
      ...driver,
      ordersCount: orders.length,
      deliveredCount: delivered,
      totalDeliveryFees
    };
  }).sort((a, b) => b.deliveredCount - a.deliveredCount);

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
              <ChartBar size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-1">تقارير التوصيل</h1>
              <p className="text-white/80">تحليل شامل لأداء خدمات التوصيل</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white/20 backdrop-blur-sm px-5 py-3 rounded-xl">
            <Calendar size={22} />
            <span className="font-semibold">{format(now, 'MMMM yyyy', { locale: ar })}</span>
          </div>
        </div>
      </div>

      {/* ملخص الشهر - بطاقات فخمة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* إجمالي الطلبات */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
                <ShoppingBag size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-sm font-medium">
                <TrendingUp size={14} />
                <span>هذا الشهر</span>
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-l from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-1">
              {monthlyOrders.length}
            </p>
            <p className="text-gray-500 font-medium">إجمالي الطلبات</p>
          </div>
        </div>

        {/* تم التوصيل */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-green-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform">
                <Truck size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-sm font-medium">
                <Award size={14} />
                <span>مكتمل</span>
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-l from-emerald-600 to-green-600 bg-clip-text text-transparent mb-1">
              {monthlyDelivered}
            </p>
            <p className="text-gray-500 font-medium">تم التوصيل</p>
          </div>
        </div>

        {/* رسوم التوصيل */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-violet-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform">
                <DollarSign size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-purple-600 bg-purple-50 px-3 py-1 rounded-full text-sm font-medium">
                <Sparkles size={14} />
                <span>رسوم</span>
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-l from-purple-600 to-violet-600 bg-clip-text text-transparent mb-1">
              {monthlyDeliveryFees.toLocaleString()}
            </p>
            <p className="text-gray-500 font-medium">رسوم التوصيل (ر.س)</p>
          </div>
        </div>

        {/* إجمالي المبيعات */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-orange-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/30 group-hover:scale-110 transition-transform">
                <Crown size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-amber-600 bg-amber-50 px-3 py-1 rounded-full text-sm font-medium">
                <Star size={14} />
                <span>مبيعات</span>
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-l from-amber-600 to-orange-600 bg-clip-text text-transparent mb-1">
              {monthlyTotalSales.toLocaleString()}
            </p>
            <p className="text-gray-500 font-medium">إجمالي المبيعات (ر.س)</p>
          </div>
        </div>
      </div>

      {/* توزيع الحالات + معدل النجاح */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* توزيع حالات الطلبات */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <ChartBar size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">توزيع حالات الطلبات</h2>
          </div>
          <div className="space-y-5">
            {statusStats.map((stat) => (
              <div key={stat.status} className="group">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">{stat.status}</span>
                  <span className="text-sm font-bold text-gray-800">{stat.count}</span>
                </div>
                <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`absolute inset-y-0 right-0 bg-gradient-to-l ${stat.color} rounded-full transition-all duration-700 group-hover:shadow-lg`}
                    style={{
                      width: `${totalOrders > 0 ? (stat.count / totalOrders) * 100 : 0}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* معدل النجاح */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
              <Target size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">معدل النجاح</h2>
          </div>
          <div className="flex items-center justify-center py-6">
            <div className="relative w-52 h-52">
              {/* الخلفية الدائرية */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="104"
                  cy="104"
                  r="90"
                  fill="none"
                  stroke="#f3f4f6"
                  strokeWidth="18"
                />
                <circle
                  cx="104"
                  cy="104"
                  r="90"
                  fill="none"
                  stroke="url(#successGradient)"
                  strokeWidth="18"
                  strokeDasharray={`${successRate * 5.65} 565`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="successGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-5xl font-bold bg-gradient-to-l from-emerald-600 to-green-600 bg-clip-text text-transparent">
                  {successRate}%
                </span>
                <span className="text-sm text-gray-500 mt-1 font-medium">معدل التوصيل</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{statusStats[0].count}</p>
              <p className="text-xs text-gray-500">تم التوصيل</p>
            </div>
            <div className="w-px h-10 bg-gray-200"></div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-600">{totalOrders}</p>
              <p className="text-xs text-gray-500">إجمالي الطلبات</p>
            </div>
          </div>
        </div>
      </div>

      {/* الملخص المالي الشهري */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
            <PiggyBank size={20} className="text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">الملخص المالي الشهري</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* الإيرادات */}
          <div className="relative group p-6 bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl border border-emerald-200 hover:shadow-lg transition-all">
            <div className="absolute top-4 left-4 w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg opacity-80 group-hover:opacity-100 transition-opacity">
              <TrendingUp size={24} className="text-white" />
            </div>
            <div className="text-center pt-8">
              <p className="text-sm text-gray-600 mb-2 font-medium">الإيرادات</p>
              <p className="text-3xl font-bold text-emerald-600">{monthlyIncome.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-1">ريال سعودي</p>
            </div>
          </div>

          {/* المصروفات */}
          <div className="relative group p-6 bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl border border-red-200 hover:shadow-lg transition-all">
            <div className="absolute top-4 left-4 w-12 h-12 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg opacity-80 group-hover:opacity-100 transition-opacity">
              <TrendingDown size={24} className="text-white" />
            </div>
            <div className="text-center pt-8">
              <p className="text-sm text-gray-600 mb-2 font-medium">المصروفات</p>
              <p className="text-3xl font-bold text-red-600">{monthlyExpenses.toLocaleString()}</p>
              <p className="text-sm text-gray-500 mt-1">ريال سعودي</p>
            </div>
          </div>

          {/* صافي الربح */}
          <div className={`relative group p-6 rounded-2xl border hover:shadow-lg transition-all ${
            monthlyProfit >= 0 
              ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200' 
              : 'bg-gradient-to-br from-orange-50 to-red-50 border-orange-200'
          }`}>
            <div className={`absolute top-4 left-4 w-12 h-12 rounded-xl flex items-center justify-center shadow-lg opacity-80 group-hover:opacity-100 transition-opacity ${
              monthlyProfit >= 0 
                ? 'bg-gradient-to-br from-amber-500 to-orange-600' 
                : 'bg-gradient-to-br from-orange-500 to-red-600'
            }`}>
              <PiggyBank size={24} className="text-white" />
            </div>
            <div className="text-center pt-8">
              <p className="text-sm text-gray-600 mb-2 font-medium">صافي الربح</p>
              <p className={`text-3xl font-bold ${monthlyProfit >= 0 ? 'text-amber-600' : 'text-orange-600'}`}>
                {monthlyProfit.toLocaleString()}
              </p>
              <p className="text-sm text-gray-500 mt-1">ريال سعودي</p>
            </div>
          </div>
        </div>
      </div>

      {/* أداء المطاعم */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <Store size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">أداء المطاعم والتموينات</h2>
              <p className="text-sm text-gray-500">ترتيب حسب عدد الطلبات</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-l from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">المطعم</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">النوع</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">الطلبات</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">تم التوصيل</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">ملغي</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">المبيعات</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">معدل النجاح</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {restaurantPerformance.slice(0, 10).map((restaurant, index) => (
                <tr key={restaurant.id} className="hover:bg-gradient-to-l hover:from-gray-50 hover:to-white transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold ${
                        index === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-600' :
                        index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-600' :
                        index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                        'bg-gradient-to-br from-gray-300 to-gray-400'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="font-semibold text-gray-800">{restaurant.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      restaurant.category === 'restaurant'
                        ? 'bg-gradient-to-l from-orange-100 to-amber-100 text-orange-700'
                        : 'bg-gradient-to-l from-blue-100 to-cyan-100 text-blue-700'
                    }`}>
                      {restaurant.category === 'restaurant' ? 'مطعم' : 'تموينات'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-700 font-medium">{restaurant.ordersCount}</td>
                  <td className="px-6 py-4 text-emerald-600 font-semibold">{restaurant.deliveredCount}</td>
                  <td className="px-6 py-4 text-red-500 font-semibold">{restaurant.cancelledCount}</td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-gray-800">{restaurant.totalSales.toLocaleString()}</span>
                    <span className="text-gray-400 text-sm mr-1">ر.س</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2.5 bg-gray-100 rounded-full w-24">
                        <div
                          className={`h-full rounded-full transition-all ${
                            restaurant.successRate >= 80 ? 'bg-gradient-to-l from-emerald-500 to-green-500' :
                            restaurant.successRate >= 50 ? 'bg-gradient-to-l from-amber-500 to-yellow-500' :
                            'bg-gradient-to-l from-red-500 to-rose-500'
                          }`}
                          style={{ width: `${restaurant.successRate}%` }}
                        />
                      </div>
                      <span className={`text-sm font-bold ${
                        restaurant.successRate >= 80 ? 'text-emerald-600' :
                        restaurant.successRate >= 50 ? 'text-amber-600' :
                        'text-red-600'
                      }`}>{restaurant.successRate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* أداء السائقين */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
              <Users size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">أداء السائقين</h2>
              <p className="text-sm text-gray-500">ترتيب حسب عدد التوصيلات</p>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-l from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">السائق</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">المركبة</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">إجمالي الطلبات</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">تم التوصيل</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">رسوم التوصيل</th>
                <th className="px-6 py-4 text-right text-sm font-bold text-gray-600">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {driverPerformance.map((driver, index) => (
                <tr key={driver.id} className="hover:bg-gradient-to-l hover:from-gray-50 hover:to-white transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold ${
                        index === 0 ? 'bg-gradient-to-br from-amber-400 to-amber-600' :
                        index === 1 ? 'bg-gradient-to-br from-gray-400 to-gray-600' :
                        index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600' :
                        'bg-gradient-to-br from-blue-400 to-blue-600'
                      }`}>
                        {driver.name.charAt(0)}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-800 block">{driver.name}</span>
                        {index < 3 && (
                          <span className="text-xs text-amber-600 flex items-center gap-1">
                            <Star size={10} className="fill-amber-500" />
                            أفضل أداء
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{driver.vehicleType}</td>
                  <td className="px-6 py-4 text-gray-700 font-medium">{driver.ordersCount}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg font-semibold">
                      {driver.deliveredCount}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-gray-800">{driver.totalDeliveryFees.toLocaleString()}</span>
                    <span className="text-gray-400 text-sm mr-1">ر.س</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      driver.isAvailable && driver.isActive
                        ? 'bg-gradient-to-l from-emerald-100 to-green-100 text-emerald-700'
                        : 'bg-gradient-to-l from-gray-100 to-slate-100 text-gray-600'
                    }`}>
                      {driver.isAvailable && driver.isActive ? '🟢 متاح' : '⚪ غير متاح'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DeliveryReportsPage;
