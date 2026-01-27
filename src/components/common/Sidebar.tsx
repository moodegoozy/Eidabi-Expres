import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import Logo from './Logo';
import {
  LayoutDashboard,
  Package,
  Warehouse,
  DollarSign,
  UtensilsCrossed,
  ShoppingBag,
  Truck,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Home,
  Sparkles,
  X,
  Users,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  section: 'shipping' | 'delivery' | 'employees' | 'attendance';
  isCollapsed: boolean;
  onToggle: () => void;
  isMobile?: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ section, isCollapsed, onToggle, isMobile = false }) => {
  const shippingLinks = [
    { to: '/shipping', icon: LayoutDashboard, label: 'لوحة التحكم', adminOnly: false },
    { to: '/shipping/shipments', icon: Package, label: 'الشحنات', adminOnly: false },
    { to: '/shipping/warehouse', icon: Warehouse, label: 'المستودع', adminOnly: false },
    { to: '/shipping/finances', icon: DollarSign, label: 'الحسابات', adminOnly: false },
    { to: '/shipping/reports', icon: BarChart3, label: 'التقارير', adminOnly: false },
    { to: '/shipping/settings', icon: Settings, label: 'الإعدادات', adminOnly: true },
  ];

  const deliveryLinks = [
    { to: '/delivery', icon: LayoutDashboard, label: 'لوحة التحكم', adminOnly: false },
    { to: '/delivery/orders', icon: ShoppingBag, label: 'الطلبات', adminOnly: false },
    { to: '/delivery/restaurants', icon: UtensilsCrossed, label: 'المطاعم والتموينات', adminOnly: false },
    { to: '/delivery/drivers', icon: Truck, label: 'السائقين', adminOnly: false },
    { to: '/delivery/finances', icon: DollarSign, label: 'الحسابات', adminOnly: false },
    { to: '/delivery/reports', icon: BarChart3, label: 'التقارير', adminOnly: false },
    { to: '/delivery/settings', icon: Settings, label: 'الإعدادات', adminOnly: true },
  ];

  const employeesLinks = [
    { to: '/employees', icon: Users, label: 'إدارة الموظفين', adminOnly: false },
  ];

  const attendanceLinks = [
    { to: '/my-attendance', icon: Calendar, label: 'تسجيل الحضور', adminOnly: false },
  ];

  const { isAdmin } = useAuth();
  const allLinks = section === 'shipping' ? shippingLinks : section === 'delivery' ? deliveryLinks : section === 'attendance' ? attendanceLinks : employeesLinks;
  // فلترة الروابط - إخفاء الإعدادات للموظف
  const links = allLinks.filter(link => !link.adminOnly || isAdmin());
  const isShipping = section === 'shipping';
  const isEmployees = section === 'employees';
  const isAttendance = section === 'attendance';

  return (
    <aside
      className={`
        ${isMobile ? 'h-full w-72 shadow-2xl' : 'fixed top-20 right-0 h-[calc(100vh-80px)]'}
        transition-all duration-300 ease-in-out
        ${isMobile ? 'z-50' : 'z-30'}
        ${isCollapsed && !isMobile ? 'w-20' : isMobile ? 'w-72' : 'w-[280px]'}
        flex flex-col
        ${
          isShipping
            ? 'bg-gradient-to-b from-slate-900 via-blue-900 to-slate-950'
            : isEmployees
            ? 'bg-gradient-to-b from-slate-900 via-purple-900 to-slate-950'
            : isAttendance
            ? 'bg-gradient-to-b from-slate-900 via-green-900 to-slate-950'
            : 'bg-gradient-to-b from-slate-900 via-orange-900 to-slate-950'
        }
      `}
    >
      {/* Decorative Top Glow */}
      <div className={`absolute top-0 left-0 w-full h-32 ${
        isShipping ? 'bg-blue-500/10' : isEmployees ? 'bg-purple-500/10' : isAttendance ? 'bg-green-500/10' : 'bg-orange-500/10'
      } blur-3xl pointer-events-none`}></div>
      
      {/* Logo Section */}
      <div className={`relative p-5 sm:p-6 border-b border-white/10 ${isCollapsed && !isMobile ? 'px-4' : ''}`}>
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group" onClick={isMobile ? onToggle : undefined}>
            <div className={`relative ${isCollapsed && !isMobile ? 'mx-auto' : ''}`}>
              <Logo 
                size={isCollapsed && !isMobile ? 'sm' : 'md'} 
                className="transition-all duration-500 group-hover:scale-110 group-hover:rotate-6"
                showShadow={true}
              />
            </div>
            {(!isCollapsed || isMobile) && (
              <div>
                <h2 className="font-bold text-white text-base sm:text-lg">نهج ستار</h2>
                <p className="text-white/50 text-[10px] sm:text-xs">
                  {isShipping ? 'قسم الشحنات والتخزين' : isEmployees ? 'إدارة الموظفين' : isAttendance ? 'تسجيل الحضور والانصراف' : 'قسم توصيل الطلبات'}
                </p>
              </div>
            )}
          </Link>
          
          {/* Mobile Close Button */}
          {isMobile && (
            <button
              onClick={onToggle}
              className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-xl transition-all"
            >
              <X size={24} />
            </button>
          )}
        </div>
      </div>

      {/* Desktop Toggle Button */}
      {!isMobile && (
        <button
          onClick={onToggle}
          className={`
            absolute top-24 -left-3 w-6 h-6 rounded-full flex items-center justify-center 
            transition-all shadow-xl z-10 border-2 border-white/20
            ${
              isShipping
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white'
                : isEmployees
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white'
                : isAttendance
                ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white'
                : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-white'
            }
          `}
        >
          {isCollapsed ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 sm:p-4 space-y-1 overflow-y-auto">
        {(!isCollapsed || isMobile) && (
          <p className="text-white/40 text-[10px] sm:text-xs font-semibold uppercase tracking-wider px-4 mb-3">
            القائمة الرئيسية
          </p>
        )}
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/shipping' || link.to === '/delivery'}
            onClick={isMobile ? onToggle : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 sm:py-3.5 rounded-xl transition-all duration-300 group ${
                isCollapsed && !isMobile ? 'justify-center' : ''
              } ${
                isActive
                  ? `${
                      isShipping 
                        ? 'bg-gradient-to-r from-blue-500/30 to-blue-600/20 text-white shadow-lg shadow-blue-500/10 border border-blue-400/30' 
                        : isEmployees
                        ? 'bg-gradient-to-r from-purple-500/30 to-purple-600/20 text-white shadow-lg shadow-purple-500/10 border border-purple-400/30'
                        : isAttendance
                        ? 'bg-gradient-to-r from-green-500/30 to-green-600/20 text-white shadow-lg shadow-green-500/10 border border-green-400/30'
                        : 'bg-gradient-to-r from-orange-500/30 to-orange-600/20 text-white shadow-lg shadow-orange-500/10 border border-orange-400/30'
                    } backdrop-blur-sm`
                  : 'text-white/60 hover:text-white hover:bg-white/10 border border-transparent'
              }`
            }
          >
            <link.icon size={20} className="flex-shrink-0" />
            {(!isCollapsed || isMobile) && (
              <span className="font-medium text-sm sm:text-base">{link.label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className={`p-3 sm:p-4 border-t border-white/10 ${isCollapsed && !isMobile ? 'px-2' : ''}`}>
        <Link
          to="/"
          onClick={isMobile ? onToggle : undefined}
          className={`
            flex items-center gap-3 px-4 py-3 rounded-xl text-white/60 hover:text-white 
            hover:bg-white/10 transition-all border border-transparent hover:border-white/10
            ${isCollapsed && !isMobile ? 'justify-center px-2' : ''}
          `}
        >
          <Home size={20} />
          {(!isCollapsed || isMobile) && <span className="font-medium text-sm sm:text-base">الرئيسية</span>}
        </Link>
      </div>

      {/* Decorative Card */}
      {(!isCollapsed || isMobile) && (
        <div className="p-3 sm:p-4">
          <div className={`
            rounded-2xl p-4 backdrop-blur-sm
            ${
              isShipping
                ? 'bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-400/20'
                : isEmployees
                ? 'bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-400/20'
                : isAttendance
                ? 'bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-400/20'
                : 'bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-400/20'
            }
          `}>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={16} className={isShipping ? 'text-blue-400' : isEmployees ? 'text-purple-400' : isAttendance ? 'text-green-400' : 'text-orange-400'} />
              <span className="text-white/80 text-xs sm:text-sm font-medium">نظام متكامل</span>
            </div>
            <p className="text-white/40 text-[10px] sm:text-xs leading-relaxed">
              إدارة شاملة بأحدث التقنيات
            </p>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
