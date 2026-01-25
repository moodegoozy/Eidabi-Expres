// أنواع المصادقة والأدوار

export type UserRole = 'admin' | 'employee' | 'driver';

export interface AppUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  driverId?: string; // للربط مع جدول السائقين إذا كان الدور driver
  isActive: boolean;
  createdAt: Date;
  updatedAt?: Date;
}

// صلاحيات كل دور
export const rolePermissions: Record<UserRole, string[]> = {
  admin: [
    'view_all',
    'manage_orders',
    'manage_drivers',
    'manage_restaurants',
    'manage_shipments',
    'manage_warehouse',
    'manage_finances',
    'manage_users',
    'view_reports',
    'manage_settings'
  ],
  employee: [
    'view_orders',
    'manage_orders',
    'view_drivers',
    'assign_orders',
    'view_restaurants'
  ],
  driver: [
    'view_my_orders',
    'update_order_status',
    'view_my_archive'
  ]
};

// أسماء الأدوار بالعربي
export const roleNames: Record<UserRole, string> = {
  admin: 'المدير',
  employee: 'الموظف',
  driver: 'المندوب'
};

// التحقق من صلاحية معينة
export const hasPermission = (role: UserRole, permission: string): boolean => {
  return rolePermissions[role].includes(permission) || rolePermissions[role].includes('view_all');
};
