import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { deliveryOrdersService } from '../../services/firebaseService';
import type { DeliveryOrder, DeliveryStatus } from '../../types';
import { 
  Package, 
  Clock, 
  CheckCircle, 
  Truck, 
  MapPin, 
  Phone, 
  User,
  LogOut,
  Archive,
  Home,
  Loader2,
  Navigation
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

type TabType = 'active' | 'archive';

const DriverDashboard: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { deliveryOrders, refreshDeliveryOrders, loading } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);

  // فلترة الطلبات الخاصة بالمندوب
  const myOrders = deliveryOrders.filter(order => order.driverId === currentUser?.driverId);
  
  // الطلبات النشطة (غير المكتملة)
  const activeOrders = myOrders.filter(order => 
    !['delivered', 'cancelled'].includes(order.status)
  );
  
  // الأرشيف (المكتملة)
  const archivedOrders = myOrders.filter(order => 
    ['delivered', 'cancelled'].includes(order.status)
  );

  // ألوان الحالات
  const statusColors: Record<DeliveryStatus, { bg: string; text: string; icon: React.ReactNode }> = {
    pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', icon: <Clock className="w-4 h-4" /> },
    confirmed: { bg: 'bg-blue-100', text: 'text-blue-700', icon: <CheckCircle className="w-4 h-4" /> },
    preparing: { bg: 'bg-purple-100', text: 'text-purple-700', icon: <Package className="w-4 h-4" /> },
    ready: { bg: 'bg-indigo-100', text: 'text-indigo-700', icon: <Package className="w-4 h-4" /> },
    picked_up: { bg: 'bg-orange-100', text: 'text-orange-700', icon: <Truck className="w-4 h-4" /> },
    in_transit: { bg: 'bg-cyan-100', text: 'text-cyan-700', icon: <Navigation className="w-4 h-4" /> },
    delivered: { bg: 'bg-green-100', text: 'text-green-700', icon: <CheckCircle className="w-4 h-4" /> },
    cancelled: { bg: 'bg-red-100', text: 'text-red-700', icon: <Clock className="w-4 h-4" /> }
  };

  // أسماء الحالات
  const statusNames: Record<DeliveryStatus, string> = {
    pending: 'في الانتظار',
    confirmed: 'تم التأكيد',
    preparing: 'قيد التحضير',
    ready: 'جاهز للاستلام',
    picked_up: 'تم الاستلام',
    in_transit: 'في الطريق',
    delivered: 'تم التسليم',
    cancelled: 'ملغي'
  };

  // الحالات التالية المتاحة للمندوب
  const nextStatuses: Partial<Record<DeliveryStatus, DeliveryStatus[]>> = {
    ready: ['picked_up'],
    picked_up: ['in_transit'],
    in_transit: ['delivered']
  };

  // تحديث حالة الطلب
  const handleUpdateStatus = async (order: DeliveryOrder, newStatus: DeliveryStatus) => {
    setUpdatingOrder(order.id);
    try {
      await deliveryOrdersService.update(order.id, {
        status: newStatus,
        ...(newStatus === 'delivered' ? { deliveredAt: new Date() } : {})
      });
      await refreshDeliveryOrders();
    } catch (error) {
      console.error('Error updating order:', error);
    } finally {
      setUpdatingOrder(null);
    }
  };

  // تسجيل الخروج
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200">
        <Loader2 className="w-12 h-12 text-orange-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" dir="rtl">
      {/* الهيدر */}
      <header className="bg-gradient-to-r from-orange-600 to-red-600 text-white shadow-lg">
        <div style={{ maxWidth: '672px', marginLeft: 'auto', marginRight: 'auto', paddingLeft: '1rem', paddingRight: '1rem', paddingTop: '1rem', paddingBottom: '1rem' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
                <Truck className="w-7 h-7" />
              </div>
              <div>
                <h1 className="font-bold text-xl">العيدابي اكسبرس</h1>
                <p className="text-orange-100 text-sm">مرحباً، {currentUser?.name}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-3 hover:bg-white/20 rounded-xl transition-colors"
              title="تسجيل الخروج"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* التبويبات */}
      <div className="bg-white/10 backdrop-blur-xl shadow-lg sticky top-0 z-10 border-b border-white/10">
        <div style={{ maxWidth: '672px', marginLeft: 'auto', marginRight: 'auto', paddingLeft: '1rem', paddingRight: '1rem' }}>
          <div className="flex">
            <button
              onClick={() => setActiveTab('active')}
              className={`flex-1 py-4 px-4 text-center font-medium transition-colors relative ${
                activeTab === 'active' 
                  ? 'text-orange-400' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Home className="w-5 h-5" />
                <span>الطلبات النشطة</span>
                {activeOrders.length > 0 && (
                  <span className="bg-orange-500 text-white text-xs px-2.5 py-1 rounded-full font-bold">
                    {activeOrders.length}
                  </span>
                )}
              </div>
              {activeTab === 'active' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-t-full"></div>
              )}
            </button>
            <button
              onClick={() => setActiveTab('archive')}
              className={`flex-1 py-4 px-4 text-center font-medium transition-colors relative ${
                activeTab === 'archive' 
                  ? 'text-orange-400' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Archive className="w-5 h-5" />
                <span>الأرشيف</span>
              </div>
              {activeTab === 'archive' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-t-full"></div>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* المحتوى */}
      <main>
        <div style={{ maxWidth: '672px', marginLeft: 'auto', marginRight: 'auto', paddingLeft: '1rem', paddingRight: '1rem', paddingTop: '2rem', paddingBottom: '2rem' }}>
        {activeTab === 'active' ? (
          activeOrders.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Package className="w-12 h-12 text-gray-500" />
              </div>
              <h3 className="text-white text-xl font-bold mb-2">لا توجد طلبات نشطة</h3>
              <p className="text-gray-400">ستظهر الطلبات الموكلة إليك هنا</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map(order => (
                <OrderCard 
                  key={order.id}
                  order={order}
                  statusColors={statusColors}
                  statusNames={statusNames}
                  nextStatuses={nextStatuses}
                  onUpdateStatus={handleUpdateStatus}
                  isUpdating={updatingOrder === order.id}
                />
              ))}
            </div>
          )
        ) : (
          archivedOrders.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <Archive className="w-12 h-12 text-gray-500" />
              </div>
              <h3 className="text-white text-xl font-bold mb-2">لا توجد طلبات في الأرشيف</h3>
              <p className="text-gray-400">الطلبات المكتملة ستظهر هنا</p>
            </div>
          ) : (
            <div className="space-y-4">
              {archivedOrders.map(order => (
                <OrderCard 
                  key={order.id}
                  order={order}
                  statusColors={statusColors}
                  statusNames={statusNames}
                  isArchive
                />
              ))}
            </div>
          )
        )}
        </div>
      </main>
    </div>
  );
};

// مكون بطاقة الطلب
interface OrderCardProps {
  order: DeliveryOrder;
  statusColors: Record<DeliveryStatus, { bg: string; text: string; icon: React.ReactNode }>;
  statusNames: Record<DeliveryStatus, string>;
  nextStatuses?: Partial<Record<DeliveryStatus, DeliveryStatus[]>>;
  onUpdateStatus?: (order: DeliveryOrder, newStatus: DeliveryStatus) => void;
  isUpdating?: boolean;
  isArchive?: boolean;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order,
  statusColors,
  statusNames,
  nextStatuses,
  onUpdateStatus,
  isUpdating,
  isArchive
}) => {
  const statusStyle = statusColors[order.status];
  const availableNextStatuses = nextStatuses?.[order.status] || [];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* الهيدر */}
      <div className="p-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-gray-500">رقم الطلب</p>
            <p className="font-bold text-gray-900">{order.orderNumber}</p>
          </div>
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${statusStyle.bg} ${statusStyle.text}`}>
            {statusStyle.icon}
            <span className="text-sm font-medium">{statusNames[order.status]}</span>
          </div>
        </div>
      </div>

      {/* التفاصيل */}
      <div className="p-4 space-y-3">
        {/* المطعم */}
        <div className="flex items-center gap-3 text-gray-700">
          <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
            <Package className="w-4 h-4 text-orange-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">المطعم</p>
            <p className="font-medium">{order.restaurantName}</p>
          </div>
        </div>

        {/* العميل */}
        <div className="flex items-center gap-3 text-gray-700">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <User className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="text-xs text-gray-500">العميل</p>
            <p className="font-medium">{order.customerName}</p>
          </div>
          <a 
            href={`tel:${order.customerPhone}`}
            className="p-2 bg-green-100 rounded-lg text-green-600 hover:bg-green-200 transition-colors"
          >
            <Phone className="w-5 h-5" />
          </a>
        </div>

        {/* العنوان */}
        <div className="flex items-start gap-3 text-gray-700">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <MapPin className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500">العنوان</p>
            <p className="font-medium">{order.customerAddress}</p>
          </div>
        </div>

        {/* المبلغ */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <span className="text-gray-500">المبلغ الإجمالي</span>
          <span className="font-bold text-lg text-gray-900">{order.total.toFixed(2)} ر.س</span>
        </div>

        {/* التاريخ */}
        <div className="text-xs text-gray-400">
          {format(order.createdAt, 'dd MMMM yyyy - hh:mm a', { locale: ar })}
        </div>
      </div>

      {/* أزرار تغيير الحالة */}
      {!isArchive && availableNextStatuses.length > 0 && (
        <div className="p-4 bg-gray-50 border-t border-gray-100">
          <div className="flex gap-2">
            {availableNextStatuses.map(status => (
              <button
                key={status}
                onClick={() => onUpdateStatus?.(order, status)}
                disabled={isUpdating}
                className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  status === 'delivered'
                    ? 'bg-green-600 text-white hover:bg-green-700'
                    : 'bg-orange-600 text-white hover:bg-orange-700'
                } disabled:opacity-50`}
              >
                {isUpdating ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    {statusColors[status].icon}
                    <span>{statusNames[status]}</span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;
