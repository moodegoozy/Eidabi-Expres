import React from 'react';
import { Package, Truck, DollarSign, Calendar } from 'lucide-react';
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

  const monthlyIncome = shippingTransactions
    .filter(t => t.type === 'income' && isWithinInterval(new Date(t.createdAt), { start: monthStart, end: monthEnd }))
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpenses = shippingTransactions
    .filter(t => t.type === 'expense' && isWithinInterval(new Date(t.createdAt), { start: monthStart, end: monthEnd }))
    .reduce((sum, t) => sum + t.amount, 0);

  // إحصائيات الحالات
  const statusStats = [
    { status: 'تم التسليم', count: shipments.filter(s => s.status === 'delivered').length, color: 'bg-green-500' },
    { status: 'في الطريق', count: shipments.filter(s => s.status === 'in_transit').length, color: 'bg-blue-500' },
    { status: 'في الانتظار', count: shipments.filter(s => s.status === 'pending').length, color: 'bg-yellow-500' },
    { status: 'في المستودع', count: shipments.filter(s => s.status === 'in_warehouse').length, color: 'bg-purple-500' },
    { status: 'مرتجع', count: shipments.filter(s => s.status === 'returned').length, color: 'bg-orange-500' },
    { status: 'ملغي', count: shipments.filter(s => s.status === 'cancelled').length, color: 'bg-red-500' },
  ];

  const totalShipments = shipments.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">التقارير - الشحنات والتخزين</h1>
        <div className="flex items-center gap-2 text-gray-500">
          <Calendar size={20} />
          <span>{format(now, 'MMMM yyyy', { locale: ar })}</span>
        </div>
      </div>

      {/* ملخص الشهر */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">ملخص الشهر الحالي</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Package className="mx-auto mb-2 text-blue-600" size={32} />
            <p className="text-2xl font-bold text-blue-600">{monthlyShipments.length}</p>
            <p className="text-sm text-gray-500">إجمالي الشحنات</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <Truck className="mx-auto mb-2 text-green-600" size={32} />
            <p className="text-2xl font-bold text-green-600">{monthlyDelivered}</p>
            <p className="text-sm text-gray-500">تم التسليم</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <DollarSign className="mx-auto mb-2 text-purple-600" size={32} />
            <p className="text-2xl font-bold text-purple-600">{monthlyIncome.toLocaleString()}</p>
            <p className="text-sm text-gray-500">الإيرادات (ر.س)</p>
          </div>
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <DollarSign className="mx-auto mb-2 text-red-600" size={32} />
            <p className="text-2xl font-bold text-red-600">{monthlyExpenses.toLocaleString()}</p>
            <p className="text-sm text-gray-500">المصروفات (ر.س)</p>
          </div>
        </div>
      </div>

      {/* توزيع حالات الشحنات */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">توزيع حالات الشحنات</h2>
          <div className="space-y-4">
            {statusStats.map((stat) => (
              <div key={stat.status} className="flex items-center gap-4">
                <div className="w-24 text-sm text-gray-600">{stat.status}</div>
                <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                  <div
                    className={`h-full ${stat.color} transition-all duration-500`}
                    style={{
                      width: `${totalShipments > 0 ? (stat.count / totalShipments) * 100 : 0}%`
                    }}
                  />
                </div>
                <div className="w-12 text-sm font-semibold text-gray-700 text-left">
                  {stat.count}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* معدل التسليم */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">معدل التسليم</h2>
          <div className="flex items-center justify-center">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="16"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="80"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="16"
                  strokeDasharray={`${totalShipments > 0 ? (statusStats[0].count / totalShipments) * 502 : 0} 502`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-gray-900">
                  {totalShipments > 0 ? Math.round((statusStats[0].count / totalShipments) * 100) : 0}%
                </span>
                <span className="text-sm text-gray-500">معدل التسليم</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* صافي الربح */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">الملخص المالي الشهري</h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-6 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-gray-500 mb-2">الإيرادات</p>
            <p className="text-2xl font-bold text-green-600">{monthlyIncome.toLocaleString()} ر.س</p>
          </div>
          <div className="text-center p-6 bg-red-50 rounded-lg border border-red-200">
            <p className="text-sm text-gray-500 mb-2">المصروفات</p>
            <p className="text-2xl font-bold text-red-600">{monthlyExpenses.toLocaleString()} ر.س</p>
          </div>
          <div className={`text-center p-6 rounded-lg border ${
            monthlyIncome - monthlyExpenses >= 0 
              ? 'bg-blue-50 border-blue-200' 
              : 'bg-orange-50 border-orange-200'
          }`}>
            <p className="text-sm text-gray-500 mb-2">صافي الربح</p>
            <p className={`text-2xl font-bold ${
              monthlyIncome - monthlyExpenses >= 0 ? 'text-blue-600' : 'text-orange-600'
            }`}>
              {(monthlyIncome - monthlyExpenses).toLocaleString()} ر.س
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShippingReportsPage;
