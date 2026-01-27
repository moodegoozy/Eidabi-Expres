import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { attendanceService, locationService } from '../../services/firebaseService';
import { 
  Calendar,
  MapPinned,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  MapPin,
  Navigation,
  Clock
} from 'lucide-react';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const EmployeeAttendancePage: React.FC = () => {
  const { currentUser } = useAuth();
  const { attendance, refreshAttendance } = useApp();
  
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

  // التحقق من الموقع عند تحميل الصفحة
  useEffect(() => {
    checkLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 rounded-2xl p-6 shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 via-indigo-600/20 to-purple-600/20 backdrop-blur-3xl"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"></div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/30">
              <Calendar className="w-10 h-10 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-black text-white mb-2">تسجيل الحضور</h1>
              <p className="text-blue-200 text-lg font-semibold">
                مرحباً، {currentUser?.name}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* حالة الحضور اليوم */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <Clock className="w-7 h-7 text-blue-600" />
              حضور اليوم
            </h3>
            <span className="text-sm text-gray-500 font-medium">
              {format(new Date(), 'dd MMMM yyyy', { locale: ar })}
            </span>
          </div>
          
          {todayAttendance ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200">
                <span className="text-sm font-medium text-gray-700">وقت الحضور</span>
                <span className="font-black text-2xl text-green-700">
                  {format(new Date(todayAttendance.checkIn), 'hh:mm a', { locale: ar })}
                </span>
              </div>
              
              {todayAttendance.checkOut ? (
                <div className="flex items-center justify-between p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200">
                  <span className="text-sm font-medium text-gray-700">وقت الانصراف</span>
                  <span className="font-black text-2xl text-blue-700">
                    {format(new Date(todayAttendance.checkOut), 'hh:mm a', { locale: ar })}
                  </span>
                </div>
              ) : (
                <button
                  onClick={handleCheckOut}
                  disabled={attendanceLoading}
                  className="w-full py-5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-black text-lg hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
                >
                  {attendanceLoading ? (
                    <Loader2 className="w-6 h-6 animate-spin" />
                  ) : (
                    <>
                      <CheckCircle2 className="w-6 h-6" />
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
              className="w-full py-5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-black text-lg hover:from-green-700 hover:to-emerald-700 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl"
            >
              {attendanceLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <CheckCircle2 className="w-6 h-6" />
                  <span>تسجيل حضور</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* معلومات الموقع */}
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
              <MapPinned className="w-7 h-7 text-orange-600" />
              حالة الموقع
            </h3>
            <button
              onClick={checkLocation}
              disabled={checkingLocation}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {checkingLocation ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MapPinned className="w-4 h-4" />
              )}
              <span>تحديث</span>
            </button>
          </div>

          {locationStatus && (
            <div className={`p-4 rounded-xl border-2 mb-4 ${
              locationStatus.isValid 
                ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-green-300' 
                : 'bg-gradient-to-br from-red-50 to-rose-50 border-red-300'
            }`}>
              <div className="flex items-start gap-3">
                {locationStatus.isValid ? (
                  <CheckCircle2 className="w-8 h-8 text-green-600 flex-shrink-0" />
                ) : (
                  <XCircle className="w-8 h-8 text-red-600 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <p className={`font-black text-lg mb-2 ${
                    locationStatus.isValid ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {locationStatus.isValid ? '✅ داخل النطاق المسموح' : '❌ خارج النطاق المسموح'}
                  </p>
                  <p className="text-sm text-gray-700 leading-relaxed">{locationStatus.message}</p>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <MapPin className="w-5 h-5 text-orange-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-gray-500 font-medium">موقع المكتب</p>
                <p className="font-mono text-xs text-gray-800">
                  {locationService.getOfficeLocation().latitude.toFixed(6)}, {locationService.getOfficeLocation().longitude.toFixed(6)}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-xs text-gray-600 font-medium">النطاق المسموح</p>
                <p className="font-bold text-blue-700">{locationService.getOfficeLocation().radius} متر</p>
              </div>
            </div>
            
            {locationStatus?.currentLocation && (
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <Navigation className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500 font-medium">موقعك الحالي</p>
                  <p className="font-mono text-xs text-gray-800">
                    {locationStatus.currentLocation.latitude.toFixed(6)}, {locationStatus.currentLocation.longitude.toFixed(6)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* الخريطة التفاعلية */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-red-50">
          <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
            <MapPinned className="w-7 h-7 text-orange-600" />
            الخريطة التفاعلية
          </h3>
          <p className="text-sm text-gray-600 mt-2">موقع المكتب والنطاق المسموح للحضور</p>
        </div>

        <div className="relative h-[500px] bg-gray-100">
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
              <MapPin className="w-20 h-20 mb-4 text-gray-400" />
              <p className="font-bold text-lg">اضغط "تحديث" للتحقق من موقعك</p>
              <p className="text-sm text-gray-400 mt-2">سيتم عرض موقعك على الخريطة</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeAttendancePage;
