import React from 'react';
import { Package, Truck, DollarSign, Calendar, TrendingUp, TrendingDown, ChartBar, Target, Sparkles, Crown, PiggyBank } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ar } from 'date-fns/locale';

const ShippingReportsPage: React.FC = () => {
  const { shipments, transactions } = useApp();

  // تصفية بيانات الشحن
  const shippingTransactions = transactions.filter(t => t.section === 'shipping');

  // إحصائيات الشهر الحالي
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const monthlyShipments = shipments.filter(s => 
    isWithinInterval(new Date(s.createdAt), { start: monthStart, end: monthEnd })
  );

  const monthlyDelivered = monthlyShipments.filter(s => s.status === 'delivered').length;

  // حساب الإيرادات من مصدرين:
  // 1. المعاملات اليدوية (transactions)
  const transactionsIncome = shippingTransactions
    .filter(t => t.type === 'income' && isWithinInterval(new Date(t.createdAt), { start: monthStart, end: monthEnd }))
    .reduce((sum, t) => sum + t.amount, 0);
  
  // 2. إيرادات الشحنات المدفوعة (shipments)
  const shipmentsRevenue = monthlyShipments
    .filter(s => s.paymentStatus === 'paid')
    .reduce((sum, s) => sum + s.price, 0);
  
  // إجمالي الإيرادات = معاملات + شحنات
  const monthlyIncome = transactionsIncome + shipmentsRevenue;

  const monthlyExpenses = shippingTransactions
    .filter(t => t.type === 'expense' && isWithinInterval(new Date(t.createdAt), { start: monthStart, end: monthEnd }))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyProfit = monthlyIncome - monthlyExpenses;

  // إحصائيات الحالات
  const statusStats = [
    { status: 'تم التسليم', count: shipments.filter(s => s.status === 'delivered').length, color: 'from-emerald-500 to-green-600' },
    { status: 'في الطريق', count: shipments.filter(s => s.status === 'in_transit').length, color: 'from-blue-500 to-cyan-600' },
    { status: 'في الانتظار', count: shipments.filter(s => s.status === 'pending').length, color: 'from-amber-500 to-yellow-600' },
    { status: 'في المستودع', count: shipments.filter(s => s.status === 'in_warehouse').length, color: 'from-purple-500 to-violet-600' },
    { status: 'مرتجع', count: shipments.filter(s => s.status === 'returned').length, color: 'from-orange-500 to-amber-600' },
    { status: 'ملغي', count: shipments.filter(s => s.status === 'cancelled').length, color: 'from-red-500 to-rose-600' },
  ];

  const totalShipments = shipments.length;
  const successRate = totalShipments > 0 ? Math.round((statusStats[0].count / totalShipments) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* الهيدر الفخم */}
      <div className="relative bg-gradient-to-l from-blue-600 via-indigo-600 to-purple-700 rounded-2xl p-8 text-white shadow-2xl">
        <div className="absolute inset-0 bg-black/10 rounded-2xl"></div>
        <div className="absolute top-0 left-0 w-40 h-40 bg-white/10 rounded-full -translate-x-20 -translate-y-20 blur-2xl"></div>
        <div className="absolute bottom-0 right-0 w-60 h-60 bg-white/10 rounded-full translate-x-20 translate-y-20 blur-3xl"></div>
        
        <div className="relative flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <ChartBar size={32} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold mb-1">تقارير الشحنات</h1>
              <p className="text-white/80">تحليل شامل لأداء خدمات الشحن والتخزين</p>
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
        {/* إجمالي الشحنات */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-cyan-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
                <Package size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-3 py-1 rounded-full text-sm font-medium">
                <TrendingUp size={14} />
                <span>هذا الشهر</span>
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-l from-blue-600 to-cyan-600 bg-clip-text text-transparent mb-1">
              {monthlyShipments.length}
            </p>
            <p className="text-gray-500 font-medium">إجمالي الشحنات</p>
          </div>
        </div>

        {/* تم التسليم */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-green-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform">
                <Truck size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full text-sm font-medium">
                <Sparkles size={14} />
                <span>مكتمل</span>
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-l from-emerald-600 to-green-600 bg-clip-text text-transparent mb-1">
              {monthlyDelivered}
            </p>
            <p className="text-gray-500 font-medium">تم التسليم</p>
          </div>
        </div>

        {/* الإيرادات */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-violet-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform">
                <DollarSign size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-purple-600 bg-purple-50 px-3 py-1 rounded-full text-sm font-medium">
                <Crown size={14} />
                <span>إيرادات</span>
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-l from-purple-600 to-violet-600 bg-clip-text text-transparent mb-1">
              {monthlyIncome.toLocaleString()}
            </p>
            <p className="text-gray-500 font-medium">الإيرادات (ر.س)</p>
          </div>
        </div>

        {/* المصروفات */}
        <div className="group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 p-6 border border-gray-100">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-rose-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="relative">
            <div className="flex items-center justify-between mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-rose-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/30 group-hover:scale-110 transition-transform">
                <TrendingDown size={26} className="text-white" />
              </div>
              <div className="flex items-center gap-1 text-red-600 bg-red-50 px-3 py-1 rounded-full text-sm font-medium">
                <TrendingDown size={14} />
                <span>مصروفات</span>
              </div>
            </div>
            <p className="text-4xl font-bold bg-gradient-to-l from-red-600 to-rose-600 bg-clip-text text-transparent mb-1">
              {monthlyExpenses.toLocaleString()}
            </p>
            <p className="text-gray-500 font-medium">المصروفات (ر.س)</p>
          </div>
        </div>
      </div>

      {/* توزيع الحالات + معدل التسليم */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* توزيع حالات الشحنات */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
              <ChartBar size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">توزيع حالات الشحنات</h2>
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
                      width: `${totalShipments > 0 ? (stat.count / totalShipments) * 100 : 0}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* معدل التسليم */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center">
              <Target size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-bold text-gray-800">معدل التسليم</h2>
          </div>
          <div className="flex items-center justify-center py-6">
            <div className="relative w-52 h-52">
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
                  stroke="url(#shippingSuccessGradient)"
                  strokeWidth="18"
                  strokeDasharray={`${successRate * 5.65} 565`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="shippingSuccessGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-5xl font-bold bg-gradient-to-l from-emerald-600 to-green-600 bg-clip-text text-transparent">
                  {successRate}%
                </span>
                <span className="text-sm text-gray-500 mt-1 font-medium">معدل التسليم</span>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t">
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-600">{statusStats[0].count}</p>
              <p className="text-xs text-gray-500">تم التسليم</p>
            </div>
            <div className="w-px h-10 bg-gray-200"></div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-600">{totalShipments}</p>
              <p className="text-xs text-gray-500">إجمالي الشحنات</p>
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
    </div>
  );
};

export default ShippingReportsPage;
