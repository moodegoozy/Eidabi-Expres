import React, { useMemo } from 'react';
import { Package, Truck, Warehouse, DollarSign, Clock, CheckCircle, ArrowUpRight, TrendingUp, AlertTriangle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import StatsCard from '../../components/common/StatsCard';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';
import StatusBadge from '../../components/common/StatusBadge';
import { Link } from 'react-router-dom';

const ShippingDashboard: React.FC = () => {
  const { shipments, warehouseItems, transactions } = useApp();

  // حساب الإحصائيات مع useMemo للأداء
  const stats = useMemo(() => ({
    total: shipments.length,
    pending: shipments.filter(s => s.status === 'pending').length,
    inTransit: shipments.filter(s => s.status === 'in_transit').length,
    delivered: shipments.filter(s => s.status === 'delivered').length,
    lowStock: warehouseItems.filter(i => i.quantity <= i.minQuantity).length
  }), [shipments, warehouseItems]);

  // حساب الإيرادات من المعاملات والشحنات المدفوعة
  const totalRevenue = useMemo(() => {
    const transactionsRevenue = transactions
      .filter(t => t.section === 'shipping' && t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const shipmentsRevenue = shipments
      .filter(s => s.paymentStatus === 'paid')
      .reduce((sum, s) => sum + s.price, 0);
    
    return transactionsRevenue + shipmentsRevenue;
  }, [transactions, shipments]);

  // آخر الشحنات - مرتبة حسب التاريخ (الأحدث أولاً)
  const recentShipments = useMemo(() => {
    return [...shipments]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [shipments]);

  return (
    <div className="space-y-6">
      {/* Header مُحسّن */}
      <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 rounded-2xl p-5 sm:p-7 shadow-xl shadow-blue-500/20">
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
              <p className="text-blue-100 text-sm">قسم الشحنات والتخزين • إدارة كاملة لجميع العمليات</p>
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
          title="إجمالي الشحنات"
          value={stats.total}
          icon={<Package size={22} />}
          color="blue"
        />
        <StatsCard
          title="في الانتظار"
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
          title="تم التسليم"
          value={stats.delivered}
          icon={<CheckCircle size={22} />}
          color="green"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
        <div className="relative">
          <StatsCard
            title="عناصر منخفضة المخزون"
            value={stats.lowStock}
            icon={<Warehouse size={22} />}
            color="red"
          />
          {stats.lowStock > 0 && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
              <AlertTriangle size={14} className="text-white" />
            </div>
          )}
        </div>
        <StatsCard
          title="إجمالي الإيرادات"
          value={`${totalRevenue.toLocaleString()} ر.س`}
          icon={<DollarSign size={22} />}
          color="cyan"
        />
      </div>

      {/* آخر الشحنات */}
      <div className="bg-gradient-to-br from-white to-gray-50/50 rounded-3xl shadow-2xl shadow-gray-300/30 border border-gray-200/50 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-l from-blue-50/30 to-transparent">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">آخر الشحنات</h2>
              <p className="text-gray-500 text-sm mt-0.5">أحدث 5 شحنات مُضافة للنظام</p>
            </div>
          </div>
          <Link 
            to="/shipping/shipments"
            className="group flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 text-white rounded-xl font-semibold hover:shadow-xl hover:shadow-blue-500/40 hover:scale-105 transition-all duration-300 text-sm"
          >
            <span>عرض الكل</span>
            <ArrowUpRight size={18} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
        
        {/* Mobile Cards View */}
        <div className="block sm:hidden p-4 space-y-3">
          {recentShipments.length === 0 ? (
            <div className="flex flex-col items-center py-12 px-4">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-3xl blur-2xl opacity-20"></div>
                <div className="relative w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-50 rounded-3xl flex items-center justify-center mb-4 border border-blue-200/50">
                  <Package size={36} className="text-blue-400" />
                </div>
              </div>
              <p className="text-gray-700 font-bold text-lg">لا توجد شحنات بعد</p>
              <p className="text-gray-400 text-sm mt-2 text-center">أضف شحنة جديدة من صفحة الشحنات للبدء</p>
              <Link 
                to="/shipping/shipments"
                className="mt-6 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-blue-500/30 transition-all"
              >
                + إضافة شحنة جديدة
              </Link>
            </div>
          ) : (
            recentShipments.map((shipment) => (
              <div key={shipment.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                    {shipment.trackingNumber}
                  </span>
                  <StatusBadge status={shipment.status} type="shipment" />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-500">المرسل:</span>
                    <span className="font-semibold text-gray-800">{shipment.senderName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">المستلم:</span>
                    <span className="font-semibold text-gray-800">{shipment.receiverName}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-gray-100 mt-2">
                    <span className="text-gray-500">السعر:</span>
                    <span className="font-bold text-lg text-gray-900">{shipment.price.toLocaleString()} ر.س</span>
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
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">رقم التتبع</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">المرسل</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">المستلم</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">الحالة</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-600 uppercase tracking-wider">السعر</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentShipments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="relative">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-3xl blur-2xl opacity-20"></div>
                        <div className="relative w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-50 rounded-3xl flex items-center justify-center mb-4 border border-blue-200/50">
                          <Package size={36} className="text-blue-400" />
                        </div>
                      </div>
                      <p className="text-gray-700 font-bold text-lg">لا توجد شحنات بعد</p>
                      <p className="text-gray-400 text-sm mt-2">أضف شحنة جديدة من صفحة الشحنات للبدء</p>
                      <Link 
                        to="/shipping/shipments"
                        className="mt-6 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-blue-500/30 transition-all"
                      >
                        + إضافة شحنة جديدة
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                recentShipments.map((shipment, idx) => (
                  <tr key={shipment.id} className={`hover:bg-blue-50/30 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}>
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">
                        {shipment.trackingNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-800">{shipment.senderName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-semibold text-gray-800">{shipment.receiverName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={shipment.status} type="shipment" />
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-base font-bold text-gray-900">
                        {shipment.price.toLocaleString()} ر.س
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

export default ShippingDashboard;
