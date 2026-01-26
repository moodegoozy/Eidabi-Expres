import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Package, UtensilsCrossed, Bell, RefreshCw, Search, Menu, X, Check, LogOut, User, Settings } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  onMenuClick?: () => void;
  isMobile?: boolean;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, isMobile = false }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { refreshAll } = useApp();
  const { currentUser, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const isShipping = location.pathname.startsWith('/shipping');
  const isDelivery = location.pathname.startsWith('/delivery');

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshAll();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const notifications = [
    { id: 1, text: 'مرحباً بك في العيدابي اكسبرس', time: 'الآن', read: false },
    { id: 2, text: 'النظام جاهز للاستخدام', time: 'منذ دقيقة', read: true },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-2xl shadow-2xl shadow-gray-200/50 border-b border-gray-200/50 sticky top-0 z-30">
      {/* خط علوي ملون */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-orange-500"></div>
      
      <div className="max-w-full mx-auto px-3 sm:px-4 lg:px-6">
        <div className="flex items-center justify-between h-16 sm:h-18 lg:h-20">
          {/* Mobile Menu Button */}
          {isMobile && (
            <button
              onClick={onMenuClick}
              className="p-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all lg:hidden"
            >
              <Menu size={24} />
            </button>
          )}
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 lg:w-12 lg:h-12 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-purple-500/20">
                <span className="text-white font-bold text-lg sm:text-xl lg:text-2xl">ع</span>
              </div>
            </div>
            <div className="hidden sm:block">
              <span className="text-base sm:text-lg lg:text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">العيدابي اكسبرس</span>
              <p className="text-[10px] sm:text-xs text-gray-400 hidden md:block">نظام محاسبي متكامل</p>
            </div>
          </Link>

          {/* Navigation - Hidden on Mobile */}
          <nav className="hidden lg:flex items-center gap-2 xl:gap-3">
            <Link
              to="/shipping"
              className={`flex items-center gap-2 px-4 xl:px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 ${
                isShipping
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Package size={18} />
              <span>الشحنات والتخزين</span>
            </Link>
            <Link
              to="/delivery"
              className={`flex items-center gap-2 px-4 xl:px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 ${
                isDelivery
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg shadow-orange-500/25'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <UtensilsCrossed size={18} />
              <span>توصيل الطلبات</span>
            </Link>
          </nav>

          {/* Mobile Navigation Pills */}
          <nav className="flex lg:hidden items-center gap-1.5">
            <Link
              to="/shipping"
              className={`p-2.5 rounded-xl transition-all duration-300 ${
                isShipping
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md shadow-blue-500/25'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <Package size={20} />
            </Link>
            <Link
              to="/delivery"
              className={`p-2.5 rounded-xl transition-all duration-300 ${
                isDelivery
                  ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-md shadow-orange-500/25'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <UtensilsCrossed size={20} />
            </Link>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Search - Desktop Only */}
            <div className="relative hidden xl:block">
              <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="بحث..."
                className="w-48 2xl:w-64 pr-10 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all"
              />
            </div>
            
            {/* Search Button - Mobile */}
            <button className="p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all xl:hidden">
              <Search size={20} />
            </button>
            
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className={`p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all`}
              title="تحديث البيانات"
            >
              <RefreshCw size={20} className={isRefreshing ? 'animate-spin' : ''} />
            </button>
            
            {/* التنبيهات */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all relative"
              >
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
              </button>
              
              {/* قائمة التنبيهات */}
              {showNotifications && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                  <div className="absolute left-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                      <h3 className="font-bold text-gray-900">التنبيهات</h3>
                      <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-600">
                        <X size={18} />
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map(notif => (
                        <div key={notif.id} className={`p-4 border-b border-gray-50 hover:bg-gray-50 ${!notif.read ? 'bg-blue-50/50' : ''}`}>
                          <p className="text-sm text-gray-800">{notif.text}</p>
                          <p className="text-xs text-gray-400 mt-1">{notif.time}</p>
                        </div>
                      ))}
                    </div>
                    <div className="p-3 bg-gray-50 text-center">
                      <button className="text-sm text-blue-600 font-medium hover:text-blue-700">
                        <Check size={14} className="inline ml-1" />
                        تحديد الكل كمقروء
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
            
            <div className="w-px h-6 sm:h-8 bg-gray-200 mx-1 sm:mx-2 hidden sm:block"></div>
            
            {/* قائمة المستخدم */}
            <div className="relative">
              <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 sm:gap-3 py-1.5 sm:py-2 px-2 sm:px-3 text-gray-600 hover:bg-gray-100 rounded-xl transition-all"
              >
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs sm:text-sm shadow-lg shadow-purple-500/20">
                  {currentUser?.name?.charAt(0) || 'م'}
                </div>
                <div className="hidden lg:block text-right">
                  <p className="text-sm font-semibold text-gray-800">{currentUser?.name || 'المستخدم'}</p>
                  <p className="text-[10px] text-gray-400">
                    {currentUser?.role === 'admin' ? 'مدير النظام' : currentUser?.role === 'employee' ? 'موظف' : 'مندوب'}
                  </p>
                </div>
              </button>
              
              {/* قائمة المستخدم المنسدلة */}
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)}></div>
                  <div className="absolute left-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 bg-gradient-to-l from-violet-50 to-purple-50">
                      <p className="font-bold text-gray-900">{currentUser?.name || 'المستخدم'}</p>
                      <p className="text-xs text-gray-500">{currentUser?.email}</p>
                    </div>
                    <div className="py-2">
                      <button className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors">
                        <User size={18} className="text-gray-400" />
                        <span className="text-sm">الملف الشخصي</span>
                      </button>
                      <button className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-gray-50 transition-colors">
                        <Settings size={18} className="text-gray-400" />
                        <span className="text-sm">الإعدادات</span>
                      </button>
                    </div>
                    <div className="border-t border-gray-100 py-2">
                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={18} />
                        <span className="text-sm">تسجيل الخروج</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
