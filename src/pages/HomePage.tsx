import React from 'react';
import { Link } from 'react-router-dom';
import { Package, UtensilsCrossed, Truck, Warehouse, DollarSign, BarChart3, Sparkles, Shield, Clock, ArrowLeft, Star, Zap, Users, Calendar, MapPin } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Logo from '../components/common/Logo';

const HomePage: React.FC = () => {
  const { isAdmin, currentUser } = useAuth();
  const isEmployee = currentUser?.role === 'employee';
  const isDriver = currentUser?.role === 'driver';

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative" dir="rtl">
      {/* Animated Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Gradient Orbs - Centered */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] bg-gradient-to-br from-blue-600/20 to-purple-600/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 w-[250px] h-[250px] sm:w-[400px] sm:h-[400px] bg-gradient-to-tr from-indigo-600/15 to-cyan-600/15 rounded-full blur-[100px] animate-pulse" style={{animationDelay: '1s'}}></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0wIDBoNjB2NjBIMHoiLz48cGF0aCBkPSJNMzAgMzBtLTEgMGExIDEgMCAxIDAgMiAwYTEgMSAwIDEgMCAtMiAwIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIi8+PC9nPjwvc3ZnPg==')] opacity-50"></div>
        
        {/* Floating Stars */}
        <div className="hidden md:block absolute top-20 right-1/4 text-yellow-400/30 animate-pulse"><Star size={12} fill="currentColor" /></div>
        <div className="hidden md:block absolute top-40 left-1/4 text-blue-400/30 animate-pulse" style={{animationDelay: '0.5s'}}><Star size={8} fill="currentColor" /></div>
      </div>

      {/* Content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        {/* Hero Section */}
        <div className="text-center mb-8 sm:mb-12">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-xl rounded-full text-white/90 text-xs sm:text-sm mb-6 border border-white/20">
            <Sparkles size={14} className="text-yellow-400 animate-pulse" />
            <span className="font-medium">نظام محاسبي متكامل ومتطور</span>
            <Zap size={14} className="text-cyan-400" />
          </div>
          
          {/* Logo */}
          <div className="relative mx-auto mb-8 group flex justify-center">
            <div className="relative animate-float">
              {/* حلقات متموجة حول الشعار */}
              <div className="absolute inset-0 -m-4 border-4 border-emerald-500/20 rounded-3xl animate-ping"></div>
              <div className="absolute inset-0 -m-2 border-2 border-teal-500/30 rounded-3xl animate-pulse"></div>
              <Logo size="xl" showShadow={true} className="relative z-10" />
            </div>
          </div>
          
          {/* Title */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white mb-3 tracking-tight">
            نهج{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-purple-400">
              ستار
            </span>
          </h1>
          
          {/* Subtitle */}
          <p className="text-sm sm:text-lg text-white/60 max-w-md mx-auto leading-relaxed">
            منصة متكاملة لإدارة الشحنات والتخزين وتوصيل الطلبات
            <br />
            <span className="text-white/40">بأحدث التقنيات وأعلى معايير الجودة</span>
          </p>
        </div>

        {/* الأقسام الرئيسية */}
        <div className={`w-full max-w-5xl grid grid-cols-1 gap-4 sm:gap-6 mb-8 sm:mb-12 ${isAdmin() ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
          {/* بطاقة تسجيل الحضور - للموظفين والمندوبين فقط */}
          {(isEmployee || isDriver) && (
            <Link
              to="/my-attendance"
              className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-2xl p-5 sm:p-6 border border-white/10 hover:border-green-400/50 transition-all duration-300 hover:scale-[1.02]"
            >
              {/* Top Gradient Line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-green-500 to-transparent opacity-50 group-hover:opacity-100 transition-opacity rounded-t-2xl"></div>
              
              <div className="flex flex-col">
                {/* Icon */}
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-green-500/30 group-hover:scale-110 transition-transform">
                  <Calendar className="text-white w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">تسجيل الحضور</h2>
                <p className="text-white/50 text-sm mb-4 leading-relaxed">
                  سجّل حضورك وانصرافك بسهولة مع خريطة تفاعلية للتحقق من الموقع
                </p>
                
                {/* Features Grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { icon: Clock, label: 'حضور وانصراف' },
                    { icon: MapPin, label: 'خريطة تفاعلية' },
                    { icon: Shield, label: 'تحقق من الموقع' },
                    { icon: BarChart3, label: 'سجل الحضور' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-white/70 bg-white/5 rounded-lg px-3 py-2 text-xs sm:text-sm">
                      <item.icon size={14} className="text-green-400 flex-shrink-0" />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
                
                {/* CTA */}
                <div className="flex items-center gap-2 text-green-400 font-semibold text-sm mt-auto">
                  <span>سجّل الآن</span>
                  <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          )}
          
          {/* قسم الشحنات والتخزين */}
          <Link
            to="/shipping"
            className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-2xl p-5 sm:p-6 border border-white/10 hover:border-blue-400/50 transition-all duration-300 hover:scale-[1.02]"
          >
            {/* Top Gradient Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50 group-hover:opacity-100 transition-opacity rounded-t-2xl"></div>
            
            <div className="flex flex-col">
              {/* Icon */}
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/30 group-hover:scale-110 transition-transform">
                <Package className="text-white w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">الشحنات والتخزين</h2>
              <p className="text-white/50 text-sm mb-4 leading-relaxed">
                إدارة شاملة للشحنات وتتبعها، مع نظام متكامل لإدارة المستودعات والمخزون
              </p>
              
              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                {[
                  { icon: Package, label: 'إدارة الشحنات' },
                  { icon: Warehouse, label: 'إدارة المستودع' },
                  { icon: DollarSign, label: 'الحسابات المالية' },
                  { icon: BarChart3, label: 'التقارير' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-white/70 bg-white/5 rounded-lg px-3 py-2 text-xs sm:text-sm">
                    <item.icon size={14} className="text-blue-400 flex-shrink-0" />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
              
              {/* CTA */}
              <div className="flex items-center gap-2 text-blue-400 font-semibold text-sm mt-auto">
                <span>الدخول للقسم</span>
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>

          {/* قسم توصيل الطلبات */}
          <Link
            to="/delivery"
            className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-2xl p-5 sm:p-6 border border-white/10 hover:border-orange-400/50 transition-all duration-300 hover:scale-[1.02]"
          >
            {/* Top Gradient Line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-orange-500 to-transparent opacity-50 group-hover:opacity-100 transition-opacity rounded-t-2xl"></div>
            
            <div className="flex flex-col">
              {/* Icon */}
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-orange-500/30 group-hover:scale-110 transition-transform">
                <UtensilsCrossed className="text-white w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">توصيل الطلبات</h2>
              <p className="text-white/50 text-sm mb-4 leading-relaxed">
                إدارة طلبات المطاعم والتموينات، مع تتبع السائقين وحساب العمولات
              </p>
              
              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                {[
                  { icon: UtensilsCrossed, label: 'المطاعم والتموينات' },
                  { icon: Truck, label: 'إدارة السائقين' },
                  { icon: DollarSign, label: 'الحسابات المالية' },
                  { icon: BarChart3, label: 'التقارير' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-white/70 bg-white/5 rounded-lg px-3 py-2 text-xs sm:text-sm">
                    <item.icon size={14} className="text-orange-400 flex-shrink-0" />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
              
              {/* CTA */}
              <div className="flex items-center gap-2 text-orange-400 font-semibold text-sm mt-auto">
                <span>الدخول للقسم</span>
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
              </div>
            </div>
          </Link>

          {/* قسم الموظفين - للمدير فقط */}
          {isAdmin() && (
            <Link
              to="/employees"
              className="group relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl rounded-2xl p-5 sm:p-6 border border-white/10 hover:border-purple-400/50 transition-all duration-300 hover:scale-[1.02]"
            >
              {/* Top Gradient Line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent opacity-50 group-hover:opacity-100 transition-opacity rounded-t-2xl"></div>
              
              <div className="flex flex-col">
                {/* Icon */}
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-purple-500/30 group-hover:scale-110 transition-transform">
                  <Users className="text-white w-6 h-6 sm:w-7 sm:h-7" />
                </div>
                
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">إدارة الموظفين</h2>
                <p className="text-white/50 text-sm mb-4 leading-relaxed">
                  إدارة شاملة للموظفين مع تتبع الحضور والانصراف وحساب الرواتب
                </p>
                
                {/* Features Grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[
                    { icon: Users, label: 'بيانات الموظفين' },
                    { icon: Clock, label: 'تسجيل الحضور' },
                    { icon: DollarSign, label: 'حساب الرواتب' },
                    { icon: BarChart3, label: 'التقارير الشهرية' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-2 text-white/70 bg-white/5 rounded-lg px-3 py-2 text-xs sm:text-sm">
                      <item.icon size={14} className="text-purple-400 flex-shrink-0" />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
                
                {/* CTA */}
                <div className="flex items-center gap-2 text-purple-400 font-semibold text-sm mt-auto">
                  <span>الدخول للقسم</span>
                  <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Features Section */}
        <div className="w-full max-w-3xl grid grid-cols-3 gap-3 sm:gap-4 mb-8">
          {[
            { icon: Shield, color: 'from-emerald-400 to-emerald-600', title: 'آمن وموثوق', desc: 'بيانات محمية بأعلى معايير الأمان' },
            { icon: Clock, color: 'from-violet-400 to-violet-600', title: 'سريع وفعال', desc: 'أداء عالي وسرعة في الاستجابة' },
            { icon: Sparkles, color: 'from-rose-400 to-rose-600', title: 'سهل الاستخدام', desc: 'واجهة مستخدم بسيطة وعصرية' },
          ].map((feature, i) => (
            <div key={i} className="text-center p-3 sm:p-5 bg-gradient-to-br from-white/[0.06] to-white/[0.02] backdrop-blur-xl rounded-xl border border-white/10 hover:border-white/20 transition-all">
              <div className={`w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br ${feature.color} rounded-lg flex items-center justify-center mx-auto mb-2 sm:mb-3 shadow-lg`}>
                <feature.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h3 className="text-xs sm:text-sm font-bold text-white mb-1">{feature.title}</h3>
              <p className="text-white/40 text-[10px] sm:text-xs hidden sm:block">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-white/[0.06] to-white/[0.02] backdrop-blur-xl rounded-full text-white/50 text-xs border border-white/10">
            <span>مبني بتقنية</span>
            <span className="text-white/70 font-medium">React + TypeScript + Firebase</span>
          </div>
          <p className="text-white/20 text-xs mt-3">
            © {new Date().getFullYear()} نهج ستار - جميع الحقوق محفوظة
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
