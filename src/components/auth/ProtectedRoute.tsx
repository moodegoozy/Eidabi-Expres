import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import type { UserRole } from '../../types/auth';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children?: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { currentUser, loading } = useAuth();

  // عرض شاشة التحميل
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 via-gray-100 to-slate-200">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  // إذا لم يكن مسجل دخول، حوله لصفحة تسجيل الدخول
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  // التحقق من الأدوار المسموحة
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // المندوب يذهب لصفحته الخاصة
    if (currentUser.role === 'driver') {
      return <Navigate to="/driver" replace />;
    }
    // غير مصرح له
    return <Navigate to="/unauthorized" replace />;
  }

  // إذا كان هناك children، اعرضها، وإلا اعرض Outlet
  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
