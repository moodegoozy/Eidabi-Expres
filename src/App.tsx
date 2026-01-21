import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './contexts/AppContext';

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

const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Home Page */}
          <Route path="/" element={<HomePage />} />

          {/* Shipping Section */}
          <Route path="/shipping" element={<MainLayout section="shipping" />}>
            <Route index element={<ShippingDashboard />} />
            <Route path="shipments" element={<ShipmentsPage />} />
            <Route path="warehouse" element={<WarehousePage />} />
            <Route path="finances" element={<ShippingFinancesPage />} />
            <Route path="reports" element={<ShippingReportsPage />} />
            <Route path="settings" element={<ShippingSettingsPage />} />
          </Route>

          {/* Delivery Section */}
          <Route path="/delivery" element={<MainLayout section="delivery" />}>
            <Route index element={<DeliveryDashboard />} />
            <Route path="orders" element={<DeliveryOrdersPage />} />
            <Route path="restaurants" element={<RestaurantsPage />} />
            <Route path="drivers" element={<DriversPage />} />
            <Route path="finances" element={<DeliveryFinancesPage />} />
            <Route path="reports" element={<DeliveryReportsPage />} />
            <Route path="settings" element={<DeliverySettingsPage />} />
          </Route>

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
