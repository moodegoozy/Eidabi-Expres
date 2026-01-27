import React, { useState } from 'react';
import { Plus, Edit, Trash2, Search, Users, Calendar, DollarSign, RefreshCw } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { Employee } from '../../types';
import { employeesService, attendanceService } from '../../services/firebaseService';
import { usersService } from '../../services/authService';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import AlertDialog from '../../components/common/AlertDialog';
import StatsCard from '../../components/common/StatsCard';
import { useDialog } from '../../hooks/useDialog';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isWeekend } from 'date-fns';
import { ar } from 'date-fns/locale';

const EmployeesPage: React.FC = () => {
  const { employees, attendance, refreshEmployees, refreshAttendance } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const { alertState, showAlert, hideAlert, confirmState, showConfirm, hideConfirm, handleConfirm } = useDialog();
  
  // التاريخ الحالي للشهر
  const [selectedMonth, setSelectedMonth] = useState(new Date());

  const [formData, setFormData] = useState<{
    name: string;
    phone: string;
    email: string;
    position: string;
    department: 'shipping' | 'delivery' | 'both';
    salary: number;
    hireDate: string;
    notes: string;
  }>({
    name: '',
    phone: '',
    email: '',
    position: '',
    department: 'both',
    salary: 0,
    hireDate: format(new Date(), 'yyyy-MM-dd'),
    notes: ''
  });

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      position: '',
      department: 'both',
      salary: 0,
      hireDate: format(new Date(), 'yyyy-MM-dd'),
      notes: ''
    });
    setSelectedEmployee(null);
  };

  const handleOpenModal = (employee?: Employee) => {
    if (employee) {
      setSelectedEmployee(employee);
      setFormData({
        name: employee.name,
        phone: employee.phone,
        email: employee.email || '',
        position: employee.position,
        department: employee.department,
        salary: employee.salary,
        hireDate: format(new Date(employee.hireDate), 'yyyy-MM-dd'),
        notes: employee.notes || ''
      });
    } else {
      resetForm();
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (selectedEmployee) {
        await employeesService.update(selectedEmployee.id, {
          ...formData,
          hireDate: new Date(formData.hireDate)
        });
      } else {
        await employeesService.create({
          ...formData,
          hireDate: new Date(formData.hireDate),
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
      await refreshEmployees();
      setIsModalOpen(false);
      resetForm();
    } catch (error) {
      console.error('خطأ في حفظ الموظف:', error);
      showAlert({ message: 'حدث خطأ أثناء حفظ بيانات الموظف', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (employee: Employee) => {
    showConfirm(
      {
        title: 'تأكيد الحذف',
        message: `هل أنت متأكد من حذف الموظف "${employee.name}"؟\n\nلا يمكن التراجع عن هذا الإجراء.`,
        confirmText: 'حذف',
        cancelText: 'إلغاء',
        type: 'danger'
      },
      async () => {
        try {
          await employeesService.delete(employee.id);
          await refreshEmployees();
        } catch (error) {
          console.error('خطأ في حذف الموظف:', error);
          showAlert({ message: 'حدث خطأ أثناء حذف الموظف', type: 'error' });
        }
      }
    );
  };

  const handleToggleActive = async (employee: Employee) => {
    try {
      await employeesService.update(employee.id, {
        isActive: !employee.isActive
      });
      await refreshEmployees();
    } catch (error) {
      console.error('خطأ في تحديث حالة الموظف:', error);
    }
  };

  // تسجيل حضور
  const handleCheckIn = async (employee: Employee) => {
    try {
      await attendanceService.checkIn(employee.id, employee.name);
      await refreshAttendance();
      showAlert({ message: `تم تسجيل حضور ${employee.name} بنجاح ✅`, type: 'success' });
    } catch (error) {
      console.error('خطأ في تسجيل الحضور:', error);
      showAlert({ message: 'حدث خطأ أثناء تسجيل الحضور', type: 'error' });
    }
  };

  // مزامنة الموظفين والمناديب من قاعدة المستخدمين
  const handleSyncEmployees = () => {
    showConfirm(
      {
        title: 'مزامنة الموظفين',
        message: 'هل تريد مزامنة الموظفين والمناديب من قاعدة المستخدمين?\n\nسيتم إضافة جميع الموظفين والمناديب الموجودين في النظام والذين لم يتم إضافتهم لنظام الموظفين بعد.',
        confirmText: 'مزامنة',
        cancelText: 'إلغاء',
        type: 'info'
      },
      async () => {
        setSyncing(true);
        try {
          const result = await usersService.syncEmployees();
          await refreshEmployees();
          
          let message = '✅ تمت المزامنة بنجاح!\n\n';
          message += `✓ تم إضافة: ${result.synced} موظف/مندوب جديد\n`;
          message += `⊘ موجود مسبقاً: ${result.skipped} موظف/مندوب\n`;
          
          if (result.errors.length > 0) {
            message += `\n⚠️ أخطاء:\n${result.errors.join('\n')}`;
          }
          
          showAlert({ message, type: 'success', title: 'نتيجة المزامنة' });
        } catch (error) {
          console.error('خطأ في المزامنة:', error);
          showAlert({ message: 'حدث خطأ أثناء المزامنة', type: 'error' });
        } finally {
          setSyncing(false);
        }
      }
    );
  };

  // الحصول على حضور اليوم لموظف
  const getTodayAttendance = (employeeId: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return attendance.find(att => {
      const attDate = new Date(att.date);
      attDate.setHours(0, 0, 0, 0);
      return att.employeeId === employeeId && attDate.getTime() === today.getTime();
    });
  };

  // حساب إحصائيات الشهر لموظف
  const getMonthlyStats = (employeeId: string) => {
    const monthStart = startOfMonth(selectedMonth);
    const monthEnd = endOfMonth(selectedMonth);
    
    const monthAttendance = attendance.filter(att => {
      const attDate = new Date(att.date);
      return att.employeeId === employeeId &&
             attDate >= monthStart &&
             attDate <= monthEnd;
    });

    const presentDays = monthAttendance.filter(a => a.status === 'present').length;
    const absentDays = monthAttendance.filter(a => a.status === 'absent').length;
    const lateDays = monthAttendance.filter(a => a.status === 'late').length;
    const leaveDays = monthAttendance.filter(a => a.status === 'leave').length;

    // حساب أيام العمل في الشهر (بدون عطلات نهاية الأسبوع)
    const allDays = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const workDays = allDays.filter(day => !isWeekend(day)).length;

    return {
      presentDays,
      absentDays,
      lateDays,
      leaveDays,
      workDays,
      attendanceRate: workDays > 0 ? ((presentDays / workDays) * 100).toFixed(1) : '0'
    };
  };

  const filteredEmployees = employees.filter(emp =>
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.phone.includes(searchQuery)
  );

  const activeEmployees = employees.filter(e => e.isActive).length;
  const totalSalaries = employees.reduce((sum, e) => sum + e.salary, 0);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative bg-gradient-to-r from-purple-800 via-pink-800 to-indigo-800 rounded-2xl p-6 shadow-xl">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-indigo-600/20 backdrop-blur-3xl"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-400 via-pink-500 to-indigo-500"></div>
        
        <div className="relative flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-500/30">
              <Users className="w-10 h-10 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-4xl font-black text-white mb-2">إدارة الموظفين</h1>
              <p className="text-purple-200 text-lg font-semibold">
                {filteredEmployees.length} موظف - {activeEmployees} نشط
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={handleSyncEmployees}
              disabled={syncing}
              className="group relative flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 text-white rounded-2xl font-black text-base shadow-xl shadow-blue-500/40 transition-all duration-500 hover:scale-105 hover:shadow-blue-500/60 overflow-hidden disabled:opacity-50 disabled:hover:scale-100"
              title="مزامنة الموظفين والمناديب من قاعدة المستخدمين"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <RefreshCw size={20} className={`relative z-10 transition-transform duration-500 ${syncing ? 'animate-spin' : 'group-hover:rotate-180'}`} />
              <span className="relative z-10">{syncing ? 'جاري المزامنة...' : 'مزامنة الموظفين'}</span>
            </button>
            
            <button
              onClick={() => handleOpenModal()}
              className="group relative flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 text-white rounded-2xl font-black text-lg shadow-2xl shadow-emerald-500/50 transition-all duration-500 hover:scale-105 hover:shadow-emerald-500/70 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-green-400 to-teal-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <Plus size={24} className="relative z-10 transition-transform duration-500 group-hover:rotate-180" />
              <span className="relative z-10">موظف جديد</span>
            </button>
          </div>
        </div>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="إجمالي الموظفين"
          value={employees.length.toString()}
          icon={<Users />}
          color="purple"
        />
        <StatsCard
          title="إجمالي الرواتب"
          value={`${totalSalaries.toLocaleString()} ر.س`}
          icon={<DollarSign />}
          color="green"
        />
        <StatsCard
          title="الشهر المحدد"
          value={format(selectedMonth, 'MMMM yyyy', { locale: ar })}
          icon={<Calendar />}
          color="blue"
        />
      </div>

      {/* شريط البحث */}
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100/50 p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-1 relative group">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-500 z-10" size={22} />
            <input
              type="text"
              placeholder="🔍 بحث بالاسم أو المسمى الوظيفي أو الجوال..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="relative w-full pr-12 pl-6 py-4 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl focus:ring-4 focus:ring-purple-500/30 focus:border-purple-500 outline-none transition-all duration-300 font-bold text-lg placeholder:text-purple-400"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <input
              type="month"
              value={format(selectedMonth, 'yyyy-MM')}
              onChange={(e) => setSelectedMonth(new Date(e.target.value))}
              className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl focus:ring-4 focus:ring-blue-500/30 focus:border-blue-500 outline-none font-bold text-lg"
            />
          </div>
        </div>
      </div>

      {/* جدول الموظفين */}
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100/50 overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-slate-50 px-6 py-4 border-b border-gray-200">
          <h3 className="text-xl font-black text-gray-800 flex items-center gap-3">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
            قائمة الموظفين
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-slate-100 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">#</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الاسم</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">المسمى الوظيفي</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">القسم</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">حضور اليوم</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الراتب</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الحضور الشهري</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الحالة</th>
                <th className="px-6 py-4 text-right text-sm font-black text-gray-800">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl flex items-center justify-center">
                        <Users className="w-12 h-12 text-gray-400" />
                      </div>
                      <div className="text-center">
                        <p className="text-xl font-bold text-gray-500">لا يوجد موظفين</p>
                        <p className="text-gray-400 mt-1">ابدأ بإضافة موظف جديد</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee, index) => {
                  const stats = getMonthlyStats(employee.id);
                  const todayAttendance = getTodayAttendance(employee.id);
                  
                  return (
                    <tr key={employee.id} className="group hover:bg-gradient-to-r hover:from-purple-50/30 hover:to-pink-50/30 transition-all duration-300">
                      <td className="px-6 py-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-lg flex items-center justify-center font-bold text-sm">
                          {index + 1}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="font-bold text-gray-800">{employee.name}</div>
                          <div className="text-sm text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded inline-block">
                            {employee.phone}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-700">{employee.position}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-bold text-sm ${
                          employee.department === 'shipping' ? 'bg-blue-100 text-blue-700' :
                          employee.department === 'delivery' ? 'bg-green-100 text-green-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {employee.department === 'shipping' ? '📦 الشحن' :
                           employee.department === 'delivery' ? '🚗 التوصيل' :
                           '⚡ كلا القسمين'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {todayAttendance ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                              <span className="text-sm font-bold text-green-700">حاضر</span>
                            </div>
                            <div className="bg-green-50 px-3 py-1 rounded-lg">
                              <div className="text-xs text-gray-600 mb-1">وقت الحضور</div>
                              <div className="font-black text-green-600 font-mono">
                                ⏰ {format(new Date(todayAttendance.checkIn!), 'HH:mm', { locale: ar })}
                              </div>
                            </div>
                            {todayAttendance.checkOut && (
                              <div className="bg-blue-50 px-3 py-1 rounded-lg">
                                <div className="text-xs text-gray-600 mb-1">وقت الانصراف</div>
                                <div className="font-black text-blue-600 font-mono">
                                  🚪 {format(new Date(todayAttendance.checkOut), 'HH:mm', { locale: ar })}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                            <span className="text-sm font-bold text-gray-500">لم يسجل حضور</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-black text-lg text-green-600">
                          {employee.salary.toLocaleString()} ر.س
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-gray-600">حاضر:</span>
                            <span className="font-black text-green-600">{stats.presentDays}</span>
                            <span className="text-xs text-gray-400">/ {stats.workDays}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-green-500 to-emerald-600"
                                style={{ width: `${stats.attendanceRate}%` }}
                              ></div>
                            </div>
                            <span className="text-xs font-bold text-gray-600">{stats.attendanceRate}%</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleActive(employee)}
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all duration-300 ${
                            employee.isActive
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'bg-red-100 text-red-700 hover:bg-red-200'
                          }`}
                        >
                          <div className={`w-2 h-2 rounded-full ${employee.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          {employee.isActive ? 'نشط' : 'معطل'}
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCheckIn(employee)}
                            className="group/btn relative w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-lg hover:shadow-green-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                            title="تسجيل حضور"
                          >
                            <Calendar size={18} />
                          </button>
                          <button
                            onClick={() => handleOpenModal(employee)}
                            className="group/btn relative w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 text-white rounded-xl hover:shadow-lg hover:shadow-amber-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                          >
                            <Edit size={18} />
                          </button>
                          <button
                          onClick={() => handleDelete(employee)}
                            className="group/btn relative w-10 h-10 bg-gradient-to-br from-red-500 to-pink-600 text-white rounded-xl hover:shadow-lg hover:shadow-red-500/30 transition-all duration-300 hover:scale-110 flex items-center justify-center"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* نموذج إضافة/تعديل موظف */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          resetForm();
        }}
        title={selectedEmployee ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">الاسم الكامل ⭐</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none font-bold transition-all duration-300"
                placeholder="أدخل اسم الموظف"
              />
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">رقم الجوال ⭐</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none font-bold font-mono transition-all duration-300"
                placeholder="05xxxxxxxx"
              />
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">البريد الإلكتروني</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none font-bold transition-all duration-300"
                placeholder="example@email.com"
              />
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">المسمى الوظيفي ⭐</label>
              <input
                type="text"
                required
                value={formData.position}
                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none font-bold transition-all duration-300"
                placeholder="مثال: موظف استقبال"
              />
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">القسم ⭐</label>
              <select
                required
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value as 'shipping' | 'delivery' | 'both' })}
                className="w-full px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none font-bold transition-all duration-300"
              >
                <option value="shipping">📦 الشحن</option>
                <option value="delivery">🚗 التوصيل</option>
                <option value="both">⚡ كلا القسمين</option>
              </select>
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">الراتب الشهري (ر.س) ⭐</label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={formData.salary}
                onChange={(e) => setFormData({ ...formData, salary: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-3 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none font-bold transition-all duration-300"
                placeholder="0.00"
              />
            </div>
            
            <div className="space-y-3">
              <label className="block text-sm font-black text-gray-800">تاريخ التعيين ⭐</label>
              <input
                type="date"
                required
                value={formData.hireDate}
                onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none font-bold transition-all duration-300"
              />
            </div>
            
            <div className="md:col-span-2 space-y-3">
              <label className="block text-sm font-black text-gray-800">ملاحظات</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-3 bg-gradient-to-r from-gray-50 to-slate-50 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-gray-500 focus:border-gray-500 outline-none font-bold transition-all duration-300 resize-none"
                rows={3}
                placeholder="أي ملاحظات إضافية..."
              />
            </div>
          </div>

          <div className="flex gap-4 justify-end pt-6 border-t-2 border-gray-200">
            <button
              type="button"
              onClick={() => {
                setIsModalOpen(false);
                resetForm();
              }}
              className="px-8 py-3 bg-gray-500 text-white rounded-xl font-bold hover:bg-gray-600 transition-colors duration-300"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={loading}
              className="group relative px-12 py-3 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 text-white rounded-xl font-bold text-lg shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/40 transition-all duration-500 hover:scale-105 disabled:opacity-50"
            >
              {loading ? (
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  جاري الحفظ...
                </div>
              ) : (
                <span>{selectedEmployee ? '✏️ تحديث البيانات' : '➕ إضافة الموظف'}</span>
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* نوافذ التأكيد والتنبيه */}
      <ConfirmDialog
        isOpen={confirmState.isOpen}
        onClose={hideConfirm}
        onConfirm={handleConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        type={confirmState.type}
      />
      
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

export default EmployeesPage;
