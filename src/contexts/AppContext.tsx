import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type {
  Shipment,
  WarehouseItem,
  Restaurant,
  DeliveryOrder,
  Driver,
  Transaction,
  Employee,
  Attendance
} from '../types';
import {
  shipmentsService,
  warehouseService,
  restaurantsService,
  deliveryOrdersService,
  driversService,
  transactionsService,
  employeesService,
  attendanceService
} from '../services/firebaseService';

interface AppContextType {
  // البيانات
  shipments: Shipment[];
  warehouseItems: WarehouseItem[];
  restaurants: Restaurant[];
  deliveryOrders: DeliveryOrder[];
  drivers: Driver[];
  transactions: Transaction[];
  employees: Employee[];
  attendance: Attendance[];
  
  // حالة التحميل
  loading: boolean;
  
  // دوال التحديث
  refreshShipments: () => Promise<void>;
  refreshWarehouse: () => Promise<void>;
  refreshRestaurants: () => Promise<void>;
  refreshDeliveryOrders: () => Promise<void>;
  refreshDrivers: () => Promise<void>;
  refreshTransactions: () => Promise<void>;
  refreshEmployees: () => Promise<void>;
  refreshAttendance: () => Promise<void>;
  refreshAll: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [warehouseItems, setWarehouseItems] = useState<WarehouseItem[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshShipments = async () => {
    try {
      const data = await shipmentsService.getAll();
      setShipments(data);
    } catch (error) {
      console.error('Error fetching shipments:', error);
    }
  };

  const refreshWarehouse = async () => {
    try {
      const data = await warehouseService.getAll();
      setWarehouseItems(data);
    } catch (error) {
      console.error('Error fetching warehouse items:', error);
    }
  };

  const refreshRestaurants = async () => {
    try {
      const data = await restaurantsService.getAll();
      setRestaurants(data);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    }
  };

  const refreshDeliveryOrders = async () => {
    try {
      const data = await deliveryOrdersService.getAll();
      setDeliveryOrders(data);
    } catch (error) {
      console.error('Error fetching delivery orders:', error);
    }
  };

  const refreshDrivers = async () => {
    try {
      const data = await driversService.getAll();
      setDrivers(data);
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const refreshTransactions = async () => {
    try {
      const data = await transactionsService.getAll();
      setTransactions(data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const refreshEmployees = async () => {
    try {
      const data = await employeesService.getAll();
      setEmployees(data);
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const refreshAttendance = async () => {
    try {
      const data = await attendanceService.getAll();
      setAttendance(data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const refreshAll = async () => {
    setLoading(true);
    try {
      await Promise.all([
        refreshShipments(),
        refreshWarehouse(),
        refreshRestaurants(),
        refreshDeliveryOrders(),
        refreshDrivers(),
        refreshTransactions(),
        refreshEmployees(),
        refreshAttendance()
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppContext.Provider
      value={{
        shipments,
        warehouseItems,
        restaurants,
        deliveryOrders,
        drivers,
        transactions,
        employees,
        attendance,
        loading,
        refreshShipments,
        refreshWarehouse,
        refreshRestaurants,
        refreshDeliveryOrders,
        refreshDrivers,
        refreshTransactions,
        refreshEmployees,
        refreshAttendance,
        refreshAll
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
