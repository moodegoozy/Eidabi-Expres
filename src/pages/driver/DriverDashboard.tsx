import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { deliveryOrdersService, attendanceService, locationService } from '../../services/firebaseService';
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
  Navigation,
  ShoppingBag,
  DollarSign,
  CreditCard,
  ChevronDown,
  ChevronUp,
  Calendar,
  MapPinned,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import Logo from '../../components/common/Logo';
import { ar } from 'date-fns/locale';

type TabType = 'active' | 'archive' | 'attendance';

const DriverDashboard: React.FC = () => {
  const { currentUser, logout } = useAuth();
  const { deliveryOrders, refreshDeliveryOrders, attendance, refreshAttendance, loading } = useApp();
  const [activeTab, setActiveTab] = useState<TabType>('active');
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  
  // حالة الحضور
  const [locationStatus, setLocationStatus] = useState<{
    isValid: boolean;
    distance: number;
    message: string;
    currentLocation?: { latitude: number; longitude: number };
  } | null>(null);
  const [checkingLocation, setCheckingLocation] = useState(false);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState<any>(null);

  // التحقق من حضور اليوم
  useEffect(() => {
    const checkTodayAttendance = async () => {
      if (currentUser?.id) {
        const today = await attendanceService.getTodayAttendance(currentUser.id);
        setTodayAttendance(today);
      }
    };
    checkTodayAttendance();
  }, [currentUser, attendance]);

  // التحقق من الموقع
  const checkLocation = async () => {
    setCheckingLocation(true);
    try {
      const result = await locationService.verifyLocation();
      const currentLoc = await locationService.getCurrentLocation();
      setLocationStatus({ ...result, currentLocation: currentLoc });
    } catch (error) {
      setLocationStatus({
        isValid: false,
        distance: -1,
        message: 'فشل الحصول على موقعك. تأكد من تفعيل GPS',
        currentLocation: undefined
      });
    } finally {
      setCheckingLocation(false);
    }
  };

  // تسجيل حضور
  const handleCheckIn = async () => {
    if (!currentUser) return;
    
    setAttendanceLoading(true);
    try {
      const locationCheck = await locationService.verifyLocation();
      
      if (!locationCheck.isValid) {
        alert(`❌ ${locationCheck.message}\n\nيجب أن تكون داخل نطاق المكتب (${locationService.getOfficeLocation().radius} متر)`);
        return;
      }
      
      await attendanceService.checkIn(currentUser.id, currentUser.name);
      await refreshAttendance();
      const today = await attendanceService.getTodayAttendance(currentUser.id);
      setTodayAttendance(today);
      alert('✅ تم تسجيل الحضور بنجاح!');
    } catch (error) {
      console.error('Error checking in:', error);
      alert('❌ حدث خطأ أثناء تسجيل الحضور');
    } finally {
      setAttendanceLoading(false);
    }
  };

  // تسجيل انصراف
  const handleCheckOut = async () => {
    if (!todayAttendance) return;
    
    setAttendanceLoading(true);
    try {
      const locationCheck = await locationService.verifyLocation();
      
      if (!locationCheck.isValid) {
        alert(`❌ ${locationCheck.message}\n\nيجب أن تكون داخل نطاق المكتب للانصراف`);
        return;
      }
      
      await attendanceService.checkOut(todayAttendance.id);
      await refreshAttendance();
      const today = await attendanceService.getTodayAttendance(currentUser?.id || '');
      setTodayAttendance(today);
      alert('✅ تم تسجيل الانصراف بنجاح!');
    } catch (error) {
      console.error('Error checking out:', error);
      alert('❌ حدث خطأ أثناء تسجيل الانصراف');
    } finally {
      setAttendanceLoading(false);
    }
  };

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
  // المندوب يقدر يبدأ التوصيل من أي حالة ويوصل مباشرة
  const nextStatuses: Partial<Record<DeliveryStatus, DeliveryStatus[]>> = {
    pending: ['picked_up', 'in_transit'],        // من في الانتظار → استلام أو جاري التوصيل
    confirmed: ['picked_up', 'in_transit'],      // من تم التأكيد → استلام أو جاري التوصيل
    preparing: ['picked_up', 'in_transit'],      // من قيد التحضير → استلام أو جاري التوصيل
    ready: ['picked_up', 'in_transit'],          // من جاهز → استلام أو جاري التوصيل
    picked_up: ['in_transit', 'delivered'],      // من تم الاستلام → جاري التوصيل أو تم التسليم
    in_transit: ['delivered']                    // من جاري التوصيل → تم التسليم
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
              <div className="relative">
                <Logo size="md" showShadow={true} />
              </div>
              <div>
                <h1 className="font-bold text-xl">نهج ستار</h1>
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
              className={`flex-1 py-4 px-2 text-center font-medium transition-colors relative ${
                activeTab === 'active' 
                  ? 'text-orange-400' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <Home className="w-5 h-5" />
                <span className="text-sm">الطلبات</span>
                {activeOrders.length > 0 && (
                  <span className="bg-orange-500 text-white text-xs px-2 py-0.5 rounded-full font-bold">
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
              className={`flex-1 py-4 px-2 text-center font-medium transition-colors relative ${
                activeTab === 'archive' 
                  ? 'text-orange-400' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <Archive className="w-5 h-5" />
                <span className="text-sm">الأرشيف</span>
              </div>
              {activeTab === 'archive' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-t-full"></div>
              )}
            </button>
            <button
              onClick={() => {
                setActiveTab('attendance');
                checkLocation();
              }}
              className={`flex-1 py-4 px-2 text-center font-medium transition-colors relative ${
                activeTab === 'attendance' 
                  ? 'text-orange-400' 
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-1.5">
                <Calendar className="w-5 h-5" />
                <span className="text-sm">الحضور</span>
              </div>
              {activeTab === 'attendance' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-t-full"></div>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* المحتوى */}
      <main>
        <div style={{ maxWidth: '672px', marginLeft: 'auto', marginRight: 'auto', paddingLeft: '1rem', paddingRight: '1rem', paddingTop: '2rem', paddingBottom: '2rem' }}>
        {activeTab === 'attendance' ? (
          <div className="space-y-6">
            {/* حالة الحضور اليوم */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">حضور اليوم</h3>
                <Calendar className="w-6 h-6 text-orange-600" />
              </div>
              
              {todayAttendance ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                    <span className="text-sm text-gray-600">وقت الحضور</span>
                    <span className="font-bold text-green-700">
                      {format(new Date(todayAttendance.checkIn), 'hh:mm a', { locale: ar })}
                    </span>
                  </div>
                  {todayAttendance.checkOut && (
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl">
                      <span className="text-sm text-gray-600">وقت الانصراف</span>
                      <span className="font-bold text-blue-700">
                        {format(new Date(todayAttendance.checkOut), 'hh:mm a', { locale: ar })}
                      </span>
                    </div>
                  )}
                  {!todayAttendance.checkOut && (
                    <button
                      onClick={handleCheckOut}
                      disabled={attendanceLoading}
                      className="w-full py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-bold hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {attendanceLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle2 className="w-5 h-5" />
                          <span>تسجيل انصراف</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              ) : (
                <button
                  onClick={handleCheckIn}
                  disabled={attendanceLoading}
                  className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-bold hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {attendanceLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      <span>تسجيل حضور</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* الخريطة التفاعلية */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-red-50">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-gray-800">📍 التحقق من الموقع</h3>
                  <button
                    onClick={checkLocation}
                    disabled={checkingLocation}
                    className="px-4 py-2 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {checkingLocation ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MapPinned className="w-4 h-4" />
                    )}
                    <span className="text-sm">تحديث</span>
                  </button>
                </div>
              </div>

              {/* نتيجة التحقق */}
              {locationStatus && (
                <div className={`p-4 border-b ${
                  locationStatus.isValid 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-red-50 border-red-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {locationStatus.isValid ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                    )}
                    <div className="flex-1">
                      <p className={`font-bold mb-1 ${
                        locationStatus.isValid ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {locationStatus.isValid ? '✅ أنت داخل النطاق المسموح' : '❌ خارج النطاق المسموح'}
                      </p>
                      <p className="text-sm text-gray-700">{locationStatus.message}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* الخريطة */}
              <div className="relative h-96 bg-gray-100">
                {locationStatus?.currentLocation ? (
                  <iframe
                    title="موقع المكتب"
                    width="100%"
                    height="100%"
                    frameBorder="0"
                    style={{ border: 0 }}
                    src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${locationService.getOfficeLocation().latitude},${locationService.getOfficeLocation().longitude}&zoom=17`}
                    allowFullScreen
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                    <MapPin className="w-16 h-16 mb-4" />
                    <p className="font-medium">اضغط "تحديث" للتحقق من موقعك</p>
                  </div>
                )}
              </div>

              {/* معلومات الموقع */}
              <div className="p-4 bg-gray-50 space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-orange-600" />
                  <span className="text-gray-600">موقع المكتب:</span>
                  <span className="font-mono text-gray-800 text-xs">
                    {locationService.getOfficeLocation().latitude.toFixed(6)}, {locationService.getOfficeLocation().longitude.toFixed(6)}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <AlertCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-600">النطاق المسموح:</span>
                  <span className="font-bold text-blue-700">{locationService.getOfficeLocation().radius} متر</span>
                </div>
                {locationStatus?.currentLocation && (
                  <div className="flex items-center gap-2 text-sm">
                    <Navigation className="w-4 h-4 text-green-600" />
                    <span className="text-gray-600">موقعك الحالي:</span>
                    <span className="font-mono text-gray-800 text-xs">
                      {locationStatus.currentLocation.latitude.toFixed(6)}, {locationStatus.currentLocation.longitude.toFixed(6)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === 'active' ? (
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
  const [showDetails, setShowDetails] = useState(false);
  const statusStyle = statusColors[order.status];
  const availableNextStatuses = nextStatuses?.[order.status] || [];
  
  // أيقونات طرق الدفع
  const paymentMethodIcons: Record<string, { icon: React.ReactNode; label: string; color: string }> = {
    cash: { icon: <DollarSign className="w-4 h-4" />, label: 'نقدي', color: 'bg-green-100 text-green-700' },
    card: { icon: <CreditCard className="w-4 h-4" />, label: 'بطاقة', color: 'bg-blue-100 text-blue-700' },
    bank_transfer: { icon: <DollarSign className="w-4 h-4" />, label: 'تحويل بنكي', color: 'bg-purple-100 text-purple-700' },
    wallet: { icon: <DollarSign className="w-4 h-4" />, label: 'محفظة', color: 'bg-orange-100 text-orange-700' }
  };
  
  const paymentMethodInfo = paymentMethodIcons[order.paymentMethod] || paymentMethodIcons.cash;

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
          <div className="flex-1">
            <p className="text-xs text-gray-500">العنوان</p>
            <p className="font-medium">{order.customerAddress}</p>
          </div>
        </div>

        {/* طريقة الدفع والمبلغ */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 border border-orange-200/50">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-lg ${paymentMethodInfo.color}`}>
                {paymentMethodInfo.icon}
              </div>
              <div>
                <p className="text-xs text-gray-500">طريقة الدفع</p>
                <p className="font-bold text-gray-800">{paymentMethodInfo.label}</p>
              </div>
            </div>
            <div className="text-left">
              <p className="text-xs text-gray-500">المبلغ الكامل</p>
              <p className="font-black text-xl text-orange-600">{order.total.toFixed(2)} ر.س</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between text-xs text-gray-600 pt-2 border-t border-orange-200/30">
            <span>المبلغ الفرعي: {order.subtotal.toFixed(2)} ر.س</span>
            <span>رسوم التوصيل: {order.deliveryFee.toFixed(2)} ر.س</span>
          </div>
        </div>

        {/* زر عرض الأصناف */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
        >
          <div className="flex items-center gap-2 text-gray-700">
            <ShoppingBag className="w-5 h-5" />
            <span className="font-medium">أصناف الطلب ({order.items.length})</span>
          </div>
          {showDetails ? (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </button>

        {/* تفاصيل الأصناف (قابلة للتوسيع) */}
        {showDetails && (
          <div className="space-y-2 animate-fade-in">
            {order.items.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-lg flex items-center justify-center font-bold text-sm">
                    {item.quantity}×
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.price.toFixed(2)} ر.س للوحدة</p>
                  </div>
                </div>
                <div className="font-bold text-gray-800">
                  {(item.quantity * item.price).toFixed(2)} ر.س
                </div>
              </div>
            ))}
            
            {order.notes && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-xl">
                <p className="text-xs text-yellow-700 font-medium mb-1">📝 ملاحظات:</p>
                <p className="text-sm text-gray-700">{order.notes}</p>
              </div>
            )}
          </div>
        )}

        {/* التاريخ */}
        <div className="flex items-center gap-2 text-xs text-gray-400 pt-2">
          <Clock className="w-4 h-4" />
          <span>{format(order.createdAt, 'dd MMMM yyyy - hh:mm a', { locale: ar })}</span>
        </div>
      </div>

      {/* أزرار تغيير الحالة */}
      {!isArchive && availableNextStatuses.length > 0 && (
        <div className="p-4 bg-gradient-to-br from-gray-50 to-slate-50 border-t border-gray-200">
          <p className="text-xs text-gray-500 font-medium mb-3 text-center">
            تحديث حالة الطلب
          </p>
          <div className="flex gap-2">
            {availableNextStatuses.map(status => {
              // تحديد اللون حسب الحالة
              let colorClass = 'bg-orange-600 hover:bg-orange-700';
              if (status === 'delivered') {
                colorClass = 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700';
              } else if (status === 'in_transit') {
                colorClass = 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700';
              } else if (status === 'picked_up') {
                colorClass = 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700';
              }
              
              return (
                <button
                  key={status}
                  onClick={() => onUpdateStatus?.(order, status)}
                  disabled={isUpdating}
                  className={`flex-1 py-4 px-4 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 text-white shadow-lg ${colorClass} disabled:opacity-50 disabled:cursor-not-allowed active:scale-95`}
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
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;
