import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';
import { AuthProvider } from './contexts/AuthContext';

// Auth Components
import ProtectedRoute from './components/auth/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import UnauthorizedPage from './pages/auth/UnauthorizedPage';
import SetupPage from './pages/auth/SetupPage';

// Layouts
import MainLayout from './layouts/MainLayout';

// Pages
import HomePage from './pages/HomePage';

// Shipping Pages
import ShippingDashboard from './pages/shipping/ShippingDashboard';
import ShipmentsPage from './pages/shipping/ShipmentsPage';
import WarehousePage from './pages/shipping/WarehousePage';
import ShippingFinancesPage from './pages/shipping/ShippingFinancesPage';
import ShippingReportsPage from './pages/shipping/ShippingReportsPage';
import ShippingSettingsPage from './pages/shipping/ShippingSettingsPage';

// Delivery Pages
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';
import DeliveryOrdersPage from './pages/delivery/DeliveryOrdersPage';
import RestaurantsPage from './pages/delivery/RestaurantsPage';
import DriversPage from './pages/delivery/DriversPage';
import DeliveryFinancesPage from './pages/delivery/DeliveryFinancesPage';
import DeliveryReportsPage from './pages/delivery/DeliveryReportsPage';
import DeliverySettingsPage from './pages/delivery/DeliverySettingsPage';

// Driver Pages
import DriverDashboard from './pages/driver/DriverDashboard';

// Employee Pages
import EmployeesPage from './pages/employees/EmployeesPage';
import EmployeeAttendancePage from './pages/attendance/EmployeeAttendancePage';

// Attendance Pages
import AttendancePage from './pages/attendance/AttendancePage';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* صفحات المصادقة */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/setup" element={<SetupPage />} />
            <Route path="/unauthorized" element={<UnauthorizedPage />} />

            {/* صفحة المندوب - للمندوبين فقط */}
            <Route path="/driver" element={
              <ProtectedRoute allowedRoles={['driver']}>
                <DriverDashboard />
              </ProtectedRoute>
            } />

            {/* صفحة تسجيل الحضور - للموظفين والمناديب */}
            <Route path="/attendance" element={
              <ProtectedRoute allowedRoles={['employee', 'driver']}>
                <AttendancePage />
              </ProtectedRoute>
            } />

            {/* الصفحة الرئيسية - للمدير والموظف فقط */}
            <Route path="/" element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <HomePage />
              </ProtectedRoute>
            } />

            {/* قسم الشحنات - للمدير فقط */}
            <Route path="/shipping" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MainLayout section="shipping" />
              </ProtectedRoute>
            }>
              <Route index element={<ShippingDashboard />} />
              <Route path="shipments" element={<ShipmentsPage />} />
              <Route path="warehouse" element={<WarehousePage />} />
              <Route path="finances" element={<ShippingFinancesPage />} />
              <Route path="reports" element={<ShippingReportsPage />} />
              <Route path="settings" element={<ShippingSettingsPage />} />
            </Route>

            {/* قسم التوصيل - للمدير والموظف */}
            <Route path="/delivery" element={
              <ProtectedRoute allowedRoles={['admin', 'employee']}>
                <MainLayout section="delivery" />
              </ProtectedRoute>
            }>
              <Route index element={<DeliveryDashboard />} />
              <Route path="orders" element={<DeliveryOrdersPage />} />
              <Route path="restaurants" element={<RestaurantsPage />} />
              <Route path="drivers" element={<DriversPage />} />
              <Route path="finances" element={<DeliveryFinancesPage />} />
              <Route path="reports" element={<DeliveryReportsPage />} />
              <Route path="settings" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DeliverySettingsPage />
                </ProtectedRoute>
              } />
            </Route>

            {/* قسم الموظفين - للمدير فقط */}
            <Route path="/employees" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MainLayout section="employees" />
              </ProtectedRoute>
            }>
              <Route index element={<EmployeesPage />} />
            </Route>

            {/* صفحة تسجيل الحضور - للموظفين والمندوبين */}
            <Route path="/my-attendance" element={
              <ProtectedRoute allowedRoles={['employee', 'driver']}>
                <MainLayout section="attendance" />
              </ProtectedRoute>
            }>
              <Route index element={<EmployeeAttendancePage />} />
            </Route>

            {/* توجيه أي مسار غير موجود */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
};

export default App;
