import React from 'react';
import { ShoppingBag, Truck, DollarSign, Calendar } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ar } from 'date-fns/locale';

const DeliveryReportsPage: React.FC = () => {
  const { deliveryOrders, restaurants, drivers } = useApp();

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

  // إحصائيات الحالات
  const statusStats = [
    { status: 'تم التوصيل', count: deliveryOrders.filter(o => o.status === 'delivered').length, color: 'bg-green-500' },
    { status: 'في الطريق', count: deliveryOrders.filter(o => o.status === 'in_transit').length, color: 'bg-blue-500' },
    { status: 'جاهز', count: deliveryOrders.filter(o => o.status === 'ready').length, color: 'bg-purple-500' },
    { status: 'قيد التحضير', count: deliveryOrders.filter(o => o.status === 'preparing').length, color: 'bg-yellow-500' },
    { status: 'في الانتظار', count: deliveryOrders.filter(o => o.status === 'pending').length, color: 'bg-orange-500' },
    { status: 'ملغي', count: deliveryOrders.filter(o => o.status === 'cancelled').length, color: 'bg-red-500' },
  ];

  const totalOrders = deliveryOrders.length;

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">التقارير - توصيل الطلبات</h1>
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
            <ShoppingBag className="mx-auto mb-2 text-blue-600" size={32} />
            <p className="text-2xl font-bold text-blue-600">{monthlyOrders.length}</p>
            <p className="text-sm text-gray-500">إجمالي الطلبات</p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <Truck className="mx-auto mb-2 text-green-600" size={32} />
            <p className="text-2xl font-bold text-green-600">{monthlyDelivered}</p>
            <p className="text-sm text-gray-500">تم التوصيل</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <DollarSign className="mx-auto mb-2 text-purple-600" size={32} />
            <p className="text-2xl font-bold text-purple-600">{monthlyDeliveryFees.toLocaleString()}</p>
            <p className="text-sm text-gray-500">رسوم التوصيل (ر.س)</p>
          </div>
          <div className="text-center p-4 bg-cyan-50 rounded-lg">
            <DollarSign className="mx-auto mb-2 text-cyan-600" size={32} />
            <p className="text-2xl font-bold text-cyan-600">{monthlyTotalSales.toLocaleString()}</p>
            <p className="text-sm text-gray-500">إجمالي المبيعات (ر.س)</p>
          </div>
        </div>
      </div>

      {/* توزيع حالات الطلبات */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">توزيع حالات الطلبات</h2>
          <div className="space-y-4">
            {statusStats.map((stat) => (
              <div key={stat.status} className="flex items-center gap-4">
                <div className="w-24 text-sm text-gray-600">{stat.status}</div>
                <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
                  <div
                    className={`h-full ${stat.color} transition-all duration-500`}
                    style={{
                      width: `${totalOrders > 0 ? (stat.count / totalOrders) * 100 : 0}%`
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

        {/* معدل التوصيل */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">معدل النجاح</h2>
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
                  strokeDasharray={`${totalOrders > 0 ? (statusStats[0].count / totalOrders) * 502 : 0} 502`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-gray-900">
                  {totalOrders > 0 ? Math.round((statusStats[0].count / totalOrders) * 100) : 0}%
                </span>
                <span className="text-sm text-gray-500">معدل التوصيل</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* أداء المطاعم */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">أداء المطاعم والتموينات</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المطعم</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">النوع</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الطلبات</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">تم التوصيل</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">ملغي</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المبيعات</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">معدل النجاح</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {restaurantPerformance.slice(0, 10).map((restaurant) => (
                <tr key={restaurant.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {restaurant.name}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      restaurant.category === 'restaurant'
                        ? 'bg-orange-100 text-orange-600'
                        : 'bg-blue-100 text-blue-600'
                    }`}>
                      {restaurant.category === 'restaurant' ? 'مطعم' : 'تموينات'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{restaurant.ordersCount}</td>
                  <td className="px-4 py-3 text-sm text-green-600">{restaurant.deliveredCount}</td>
                  <td className="px-4 py-3 text-sm text-red-600">{restaurant.cancelledCount}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                    {restaurant.totalSales.toLocaleString()} ر.س
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-100 rounded-full h-2 w-20">
                        <div
                          className="h-full bg-green-500 rounded-full"
                          style={{ width: `${restaurant.successRate}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{restaurant.successRate}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* أداء السائقين */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">أداء السائقين</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">السائق</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">المركبة</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">إجمالي الطلبات</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">تم التوصيل</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">رسوم التوصيل</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {driverPerformance.map((driver) => (
                <tr key={driver.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {driver.name}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{driver.vehicleType}</td>
                  <td className="px-4 py-3 text-sm text-gray-700">{driver.ordersCount}</td>
                  <td className="px-4 py-3 text-sm text-green-600">{driver.deliveredCount}</td>
                  <td className="px-4 py-3 text-sm text-gray-900 font-medium">
                    {driver.totalDeliveryFees.toLocaleString()} ر.س
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      driver.isAvailable && driver.isActive
                        ? 'bg-green-100 text-green-600'
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {driver.isAvailable && driver.isActive ? 'متاح' : 'غير متاح'}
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
