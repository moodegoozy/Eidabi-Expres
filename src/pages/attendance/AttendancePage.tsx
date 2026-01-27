import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, CheckCircle, XCircle, Loader } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { employeesService, attendanceService, locationService } from '../../services/firebaseService';
import AlertDialog from '../../components/common/AlertDialog';
import { useDialog } from '../../hooks/useDialog';
import type { Employee, Attendance } from '../../types';
import { format } from 'date-fns';
import { ar } from 'date-fns/locale';

const AttendancePage: React.FC = () => {
  const { currentUser } = useAuth();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const { alertState, showAlert, hideAlert } = useDialog();
  const [locationStatus, setLocationStatus] = useState<{
    isValid: boolean;
    distance: number;
    message: string;
  } | null>(null);

  // جلب بيانات الموظف والحضور
  useEffect(() => {
    const fetchData = async () => {
      if (!currentUser) return;

      try {
        // البحث عن الموظف بواسطة userId
        const employees = await employeesService.getAll();
        const emp = employees.find(e => e.userId === currentUser.id);
        
        if (emp) {
          setEmployee(emp);
          // جلب حضور اليوم
          const attendance = await attendanceService.getTodayAttendance(emp.id);
          setTodayAttendance(attendance);
        }
      } catch (error) {
        console.error('خطأ في جلب البيانات:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  // تسجيل حضور
  const handleCheckIn = async () => {
    if (!employee) return;

    setChecking(true);
    try {
      // التحقق من الموقع أولاً
      const locationResult = await locationService.verifyLocation();
      setLocationStatus(locationResult);

      if (!locationResult.isValid) {
        showAlert({ message: locationResult.message, type: 'error' });
        setChecking(false);
        return;
      }

      // تسجيل الحضور
      await attendanceService.checkIn(employee.id, employee.name);
      
      // تحديث الحضور
      const attendance = await attendanceService.getTodayAttendance(employee.id);
      setTodayAttendance(attendance);
      
      showAlert({ message: '✅ تم تسجيل حضورك بنجاح!', type: 'success' });
    } catch (error) {
      console.error('خطأ في تسجيل الحضور:', error);
      showAlert({ message: 'حدث خطأ أثناء تسجيل الحضور', type: 'error' });
    } finally {
      setChecking(false);
    }
  };

  // تسجيل انصراف
  const handleCheckOut = async () => {
    if (!todayAttendance) return;

    setChecking(true);
    try {
      // التحقق من الموقع أولاً
      const locationResult = await locationService.verifyLocation();
      setLocationStatus(locationResult);

      if (!locationResult.isValid) {
        showAlert({ message: locationResult.message, type: 'error' });
        setChecking(false);
        return;
      }

      await attendanceService.checkOut(todayAttendance.id);
      
      // تحديث الحضور
      const attendance = await attendanceService.getTodayAttendance(employee!.id);
      setTodayAttendance(attendance);
      
      showAlert({ message: '✅ تم تسجيل انصرافك بنجاح!', type: 'success' });
    } catch (error) {
      console.error('خطأ في تسجيل الانصراف:', error);
      showAlert({ message: 'حدث خطأ أثناء تسجيل الانصراف', type: 'error' });
    } finally {
      setChecking(false);
    }
  };

  // التحقق من الموقع فقط
  const handleVerifyLocation = async () => {
    setChecking(true);
    try {
      const result = await locationService.verifyLocation();
      setLocationStatus(result);
    } catch (error) {
      console.error('خطأ في التحقق من الموقع:', error);
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-bold">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-orange-50">
        <div className="text-center bg-white rounded-3xl p-12 shadow-2xl">
          <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
          <h2 className="text-2xl font-black text-gray-800 mb-4">غير مسجل كموظف</h2>
          <p className="text-gray-600 font-bold">حسابك غير مرتبط بنظام الموظفين.</p>
          <p className="text-gray-500 mt-2">يرجى التواصل مع الإدارة.</p>
        </div>
      </div>
    );
  }

  const officeLocation = locationService.getOfficeLocation();
  const now = new Date();
  const hasCheckedIn = !!(todayAttendance && todayAttendance.checkIn);
  const hasCheckedOut = !!(todayAttendance && todayAttendance.checkOut);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-indigo-800 via-purple-800 to-pink-800 rounded-3xl p-8 shadow-2xl overflow-hidden">
          <div className="absolute inset-0 bg-white/10 backdrop-blur-3xl"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500"></div>
          
          <div className="relative">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-3xl flex items-center justify-center">
                <Calendar className="w-10 h-10 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-4xl font-black text-white mb-2">تسجيل الحضور</h1>
                <p className="text-blue-200 text-lg font-bold">
                  {format(now, 'EEEE، d MMMM yyyy', { locale: ar })}
                </p>
              </div>
            </div>

            {/* معلومات الموظف */}
            <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-blue-200 text-sm mb-1">الاسم</p>
                  <p className="text-white font-black text-xl">{employee.name}</p>
                </div>
                <div>
                  <p className="text-blue-200 text-sm mb-1">المسمى الوظيفي</p>
                  <p className="text-white font-black text-xl">{employee.position}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* حالة الموقع */}
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center">
              <MapPin className="w-8 h-8 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">التحقق من الموقع</h2>
              <p className="text-gray-500 font-bold">يجب أن تكون داخل المكتب</p>
            </div>
          </div>

          {/* معلومات الموقع المسموح */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 mb-6">
            <h3 className="font-black text-gray-800 mb-4 flex items-center gap-2">
              <MapPin size={20} className="text-blue-600" />
              موقع المكتب
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="text-gray-600 mb-1">خط العرض</p>
                <p className="font-mono font-bold text-gray-800">{officeLocation.latitude}</p>
              </div>
              <div>
                <p className="text-gray-600 mb-1">خط الطول</p>
                <p className="font-mono font-bold text-gray-800">{officeLocation.longitude}</p>
              </div>
              <div>
                <p className="text-gray-600 mb-1">النطاق المسموح</p>
                <p className="font-bold text-gray-800">{officeLocation.radius} متر</p>
              </div>
            </div>
          </div>

          {/* نتيجة التحقق */}
          {locationStatus && (
            <div className={`rounded-2xl p-6 mb-6 ${
              locationStatus.isValid
                ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200'
                : 'bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200'
            }`}>
              <div className="flex items-center gap-4">
                {locationStatus.isValid ? (
                  <CheckCircle className="w-12 h-12 text-green-600" />
                ) : (
                  <XCircle className="w-12 h-12 text-red-600" />
                )}
                <div className="flex-1">
                  <p className={`text-xl font-black ${
                    locationStatus.isValid ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {locationStatus.message}
                  </p>
                  {locationStatus.distance >= 0 && (
                    <p className="text-gray-600 font-bold mt-1">
                      المسافة من المكتب: {locationStatus.distance} متر
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* زر التحقق */}
          <button
            onClick={handleVerifyLocation}
            disabled={checking}
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl font-black text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            {checking ? (
              <span className="flex items-center justify-center gap-3">
                <Loader className="w-5 h-5 animate-spin" />
                جاري التحقق...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-3">
                <MapPin size={20} />
                التحقق من الموقع الآن
              </span>
            )}
          </button>
        </div>

        {/* حالة الحضور اليوم */}
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center">
              <Clock className="w-8 h-8 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-gray-800">حضور اليوم</h2>
              <p className="text-gray-500 font-bold">
                {format(now, 'HH:mm', { locale: ar })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* وقت الحضور */}
            <div className={`rounded-2xl p-6 ${
              hasCheckedIn
                ? 'bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200'
                : 'bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-gray-200'
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <CheckCircle className={`w-8 h-8 ${hasCheckedIn ? 'text-green-600' : 'text-gray-400'}`} />
                <h3 className="font-black text-gray-800">وقت الحضور</h3>
              </div>
              {hasCheckedIn ? (
                <p className="text-3xl font-black text-green-600">
                  {format(new Date(todayAttendance.checkIn!), 'HH:mm', { locale: ar })}
                </p>
              ) : (
                <p className="text-xl font-bold text-gray-400">لم يتم التسجيل</p>
              )}
            </div>

            {/* وقت الانصراف */}
            <div className={`rounded-2xl p-6 ${
              hasCheckedOut
                ? 'bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200'
                : 'bg-gradient-to-br from-gray-50 to-slate-50 border-2 border-gray-200'
            }`}>
              <div className="flex items-center gap-3 mb-3">
                <Clock className={`w-8 h-8 ${hasCheckedOut ? 'text-blue-600' : 'text-gray-400'}`} />
                <h3 className="font-black text-gray-800">وقت الانصراف</h3>
              </div>
              {hasCheckedOut ? (
                <p className="text-3xl font-black text-blue-600">
                  {format(new Date(todayAttendance.checkOut!), 'HH:mm', { locale: ar })}
                </p>
              ) : (
                <p className="text-xl font-bold text-gray-400">لم يتم التسجيل</p>
              )}
            </div>
          </div>

          {/* أزرار التسجيل */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={handleCheckIn}
              disabled={checking || hasCheckedIn}
              className="py-5 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-600 text-white rounded-2xl font-black text-xl shadow-2xl hover:shadow-emerald-500/30 transition-all duration-500 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              {checking ? (
                <span className="flex items-center justify-center gap-3">
                  <Loader className="w-6 h-6 animate-spin" />
                  جاري التسجيل...
                </span>
              ) : hasCheckedIn ? (
                <span className="flex items-center justify-center gap-3">
                  <CheckCircle size={24} />
                  تم تسجيل الحضور
                </span>
              ) : (
                <span className="flex items-center justify-center gap-3">
                  <CheckCircle size={24} />
                  تسجيل حضور
                </span>
              )}
            </button>

            <button
              onClick={handleCheckOut}
              disabled={checking || !hasCheckedIn || hasCheckedOut}
              className="py-5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 text-white rounded-2xl font-black text-xl shadow-2xl hover:shadow-blue-500/30 transition-all duration-500 hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
            >
              {checking ? (
                <span className="flex items-center justify-center gap-3">
                  <Loader className="w-6 h-6 animate-spin" />
                  جاري التسجيل...
                </span>
              ) : hasCheckedOut ? (
                <span className="flex items-center justify-center gap-3">
                  <Clock size={24} />
                  تم تسجيل الانصراف
                </span>
              ) : (
                <span className="flex items-center justify-center gap-3">
                  <Clock size={24} />
                  تسجيل انصراف
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

    {/* نافذة التنبيه */}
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

export default AttendancePage;
