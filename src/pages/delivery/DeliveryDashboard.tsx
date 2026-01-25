import React, { useMemo } from 'react';
import { ShoppingBag, Truck, Clock, CheckCircle, DollarSign, UtensilsCrossed, ArrowUpRight, TrendingUp, Users } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import StatsCard from '../../components/common/StatsCard';
import StatusBadge from '../../components/common/StatusBadge';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import { Link } from 'react-router-dom';

const DeliveryDashboard: React.FC = () => {
  const { deliveryOrders, restaurants, drivers } = useApp();

  // حساب الإحصائيات مع useMemo للأداء
  const stats = useMemo(() => ({
    total: deliveryOrders.length,
    pending: deliveryOrders.filter(o => o.status === 'pending').length,
    inTransit: deliveryOrders.filter(o => o.status === 'in_transit').length,
    delivered: deliveryOrders.filter(o => o.status === 'delivered').length,
    activeRestaurants: restaurants.filter(r => r.isActive).length,
    availableDrivers: drivers.filter(d => d.isAvailable && d.isActive).length
  }), [deliveryOrders, restaurants, drivers]);

  // حساب إيرادات اليوم (رسوم التوصيل فقط - عمولة المندوب تُخصم)
  const todayRevenue = useMemo(() => {
    const today = new Date();
    return deliveryOrders
      .filter(o => {
        const orderDate = new Date(o.createdAt);
        return orderDate.toDateString() === today.toDateString() && o.status === 'delivered';
      })
      .reduce((sum, o) => {
        // حساب عمولة المندوب من رسوم التوصيل
        const driver = drivers.find(d => d.id === o.driverId);
        const driverCommission = driver ? (o.deliveryFee * (driver.commissionRate || 0) / 100) : 0;
        // الإيراد = رسوم التوصيل - عمولة المندوب
        return sum + (o.deliveryFee - driverCommission);
      }, 0);
  }, [deliveryOrders, drivers]);

  // آخر الطلبات - مرتبة حسب التاريخ (الأحدث أولاً)
  const recentOrders = useMemo(() => {
    return [...deliveryOrders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [deliveryOrders]);

  return (
    <div className="space-y-6">
      {/* Header مُحسّن */}
      <div className="relative bg-gradient-to-br from-orange-500 via-orange-600 to-amber-700 rounded-2xl p-5 sm:p-7 shadow-xl shadow-orange-500/20">
        {/* خلفية زخرفية */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-40 h-40 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-60 h-60 bg-white rounded-full blur-3xl"></div>
        </div>
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
                لوحة التحكم
              </h1>
              <p className="text-orange-100 text-sm">قسم توصيل الطلبات • إدارة المطاعم والتموينات</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 bg-white/20 backdrop-blur-sm rounded-xl text-white font-medium text-sm border border-white/30">
              {format(new Date(), 'EEEE، d MMMM yyyy', { locale: ar })}
            </div>
          </div>
        </div>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        <StatsCard
          title="إجمالي الطلبات"
          value={stats.total}
          icon={<ShoppingBag size={22} />}
          color="blue"
        />
        <StatsCard
          title="طلبات جديدة"
          value={stats.pending}
          icon={<Clock size={22} />}
          color="orange"
        />
        <StatsCard
          title="في الطريق"
          value={stats.inTransit}
          icon={<Truck size={22} />}
          color="purple"
        />
        <StatsCard
          title="تم التوصيل"
          value={stats.delivered}
          icon={<CheckCircle size={22} />}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
        <StatsCard
          title="المطاعم النشطة"
          value={stats.activeRestaurants}
          icon={<UtensilsCrossed size={22} />}
          color="cyan"
        />
        <StatsCard
          title="السائقين المتاحين"
          value={stats.availableDrivers}
          icon={<Users size={22} />}
          color="green"
        />
        <StatsCard
          title="إيرادات اليوم"
          value={`${todayRevenue.toLocaleString()} ر.س`}
          icon={<DollarSign size={22} />}
          color="blue"
        />
      </div>

      {/* آخر الطلبات */}
      <div className="bg-gradient-to-br from-white to-gray-50/50 rounded-3xl shadow-2xl shadow-gray-300/30 border border-gray-200/50 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-l from-orange-50/30 to-transparent">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <ShoppingBag className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">آخر الطلبات</h2>
              <p className="text-gray-500 text-sm mt-0.5">أحدث 5 طلبات مُضافة للنظام</p>
            </div>
          </div>
          <Link 
            to="/delivery/orders"
            className="group flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 via-orange-600 to-amber-600 text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-orange-500/40 hover:scale-105 transition-all duration-300 text-sm"
          >
            <span>عرض الكل</span>
            <ArrowUpRight size={18} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
        
        {/* Mobile Cards View */}
        <div className="block sm:hidden p-4 space-y-3">
          {recentOrders.length === 0 ? (
            <div className="flex flex-col items-center py-12 px-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-amber-500 rounded-3xl blur-2xl opacity-20"></div>
                <div className="relative w-20 h-20 bg-gradient-to-br from-orange-100 to-amber-50 rounded-3xl flex items-center justify-center mb-4 border border-orange-200/50">
                  <ShoppingBag size={36} className="text-orange-400" />
                </div>
              </div>
              <p className="text-gray-700 font-bold text-lg">لا توجد طلبات بعد</p>
              <p className="text-gray-400 text-sm mt-2 text-center">أضف طلب جديد من صفحة الطلبات للبدء</p>
              <Link 
                to="/delivery/orders"
                className="mt-6 px-6 py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-orange-500/30 transition-all"
              >
                + إضافة طلب جديد
              </Link>
            </div>
          ) : (
            recentOrders.map((order) => (
              <div key={order.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg border border-orange-100">
                    {order.orderNumber}
                  </span>
                  <StatusBadge status={order.status} type="delivery" />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">المطعم:</span>
                    <span className="font-semibold text-gray-800">{order.restaurantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">العميل:</span>
                    <span className="font-semibold text-gray-800">{order.customerName}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-gray-100 mt-2">
                    <span className="text-gray-500">المجموع:</span>
                    <span className="font-bold text-lg text-gray-900">{order.total.toLocaleString()} ر.س</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gradient-to-l from-gray-100/80 to-gray-50/50">
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">رقم الطلب</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">المطعم</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">العميل</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">الحالة</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">المجموع</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-400 to-amber-500 rounded-3xl blur-2xl opacity-20"></div>
                        <div className="relative w-20 h-20 bg-gradient-to-br from-orange-100 to-amber-50 rounded-3xl flex items-center justify-center mb-4 border border-orange-200/50">
                          <ShoppingBag size={36} className="text-orange-400" />
                        </div>
                      </div>
                      <p className="text-gray-700 font-bold text-lg">لا توجد طلبات بعد</p>
                      <p className="text-gray-400 text-sm mt-2">أضف طلب جديد من صفحة الطلبات للبدء</p>
                      <Link 
                        to="/delivery/orders"
                        className="mt-6 px-6 py-2.5 bg-gradient-to-r from-orange-500 to-amber-600 text-white rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-orange-500/30 transition-all"
                      >
                        + إضافة طلب جديد
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                recentOrders.map((order, idx) => (
                  <tr key={order.id} className={`hover:bg-orange-50/30 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm font-bold text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg border border-orange-100">
                        {order.orderNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-800">{order.restaurantName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-semibold text-gray-800">{order.customerName}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{order.customerPhone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.status} type="delivery" />
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-base font-bold text-gray-900">
                        {order.total.toLocaleString()} ر.س
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DeliveryDashboard;
