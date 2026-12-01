/**
 * Work2Job - Restaurante SaaS Module
 * Módulo especializado para restaurantes
 * Aislamiento completo: no afecta a otros giros
 */

import type { GiroType, SaasModule } from '@/types';
import { BaseSaasModule, registerModule, createBaseModuleDefinition } from '../plantilla-base';

// ============================================
// TYPES SPECIFIC TO RESTAURANTE
// ============================================

export interface MenuCategory {
  id: string;
  name: string;
  description?: string;
  image?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  image?: string;
  allergens: string[];
  dietaryTags: string[]; // vegano, vegetariano, sin gluten, etc.
  prepTime: number; // minutos
  isAvailable: boolean;
  isFeatured: boolean;
  sortOrder: number;
  inventory?: { track: boolean; quantity?: number; unit?: string };
  variations?: MenuVariation[];
  addons?: MenuAddon[];
  createdAt: Date;
  updatedAt: Date;
}

export interface MenuVariation {
  id: string;
  name: string;
  priceAdjustment: number;
  isDefault: boolean;
}

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
  required: boolean;
  maxQuantity: number;
}

export interface Table {
  id: string;
  number: string;
  name?: string;
  capacity: number;
  zone: string; // terraza, interior, privado, barra
  status: 'free' | 'occupied' | 'reserved' | 'cleaning' | 'maintenance';
  qrCode?: string;
  position?: { x: number; y: number };
  createdAt: Date;
  updatedAt: Date;
}

export interface Reservation {
  id: string;
  customerId: string;
  tableId?: string;
  status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled' | 'no_show';
  partySize: number;
  date: Date;
  time: string; // HH:mm
  duration: number; // minutos
  specialRequests?: string;
  source: 'walkin' | 'phone' | 'online' | 'widget';
  assignedStaffId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: string;
  tenantId: string;
  customerId?: string;
  tableId?: string;
  type: 'dine_in' | 'takeout' | 'delivery' | 'drive_thru';
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'served' | 'paid' | 'cancelled';
  items: OrderItem[];
  totals: OrderTotals;
  payment?: Payment;
  timeline: OrderTimelineEvent[];
  notes?: string;
  source: 'pos' | 'online' | 'kiosk' | 'widget';
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  variations: { name: string; priceAdjustment: number }[];
  addons: { id: string; name: string; price: number }[];
  status: 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';
  notes?: string;
  kitchenStation?: string;
}

export interface OrderTotals {
  subtotal: number;
  tax: number;
  serviceCharge: number;
  discount: number;
  total: number;
  currency: string;
}

export interface Payment {
  id: string;
  method: 'cash' | 'card' | 'transfer' | 'wallet' | 'split';
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'partial';
  amount: number;
  currency: string;
  transactionId?: string;
  splitPayments?: SplitPayment[];
  processedAt?: Date;
}

export interface SplitPayment {
  method: string;
  amount: number;
  reference?: string;
}

export interface OrderTimelineEvent {
  id: string;
  status: string;
  description: string;
  userId?: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

export interface InventoryItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  unit: string;
  currentStock: number;
  minStock: number;
  maxStock?: number;
  cost: number;
  supplierId?: string;
  batchTracking: boolean;
  expiryTracking: boolean;
  location?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface KitchenStation {
  id: string;
  name: string;
  type: 'grill' | 'fryer' | 'salad' | 'dessert' | 'bar' | 'general';
  assignedStaff: string[];
  isActive: boolean;
  createdAt: Date;
}

export interface Staff {
  id: string; // user UID
  profile: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    avatar?: string;
    position: 'manager' | 'waiter' | 'chef' | 'bartender' | 'host' | 'cashier' | 'delivery';
    department: 'kitchen' | 'service' | 'bar' | 'management';
  };
  schedule: {
    timezone: string;
    workingHours: { day: number; start: string; end: string; enabled: boolean }[];
    exceptions: { date: Date; reason: string; hours?: { start: string; end: string } }[];
  };
  permissions: string[];
  metrics: {
    totalOrders: number;
    totalSales: number;
    avgRating: number;
    thisMonth: { orders: number; sales: number };
  };
  status: 'active' | 'inactive' | 'on_leave';
  hireDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// RESTAURANTE MODULE CLASS
// ============================================

export class RestauranteModule extends BaseSaasModule {
  getId(): string {
    return 'restaurante';
  }

  getName(): string {
    return 'Módulo Restaurante';
  }

  getVersion(): string {
    return '1.0.0';
  }

  getDescription(): string {
    return 'Gestión completa para restaurantes: menú, pedidos, mesas, reservas, cocina e inventario';
  }

  getGiro(): GiroType {
    return 'restaurante';
  }

  getRoutes() {
    return [
      { path: '/dashboard', component: 'RestaurantDashboard', title: 'Dashboard', icon: 'layout-dashboard', permissions: ['module:read'] },
      { path: '/menu', component: 'MenuManagement', title: 'Menú', icon: 'menu', permissions: ['module:manage_data'] },
      { path: '/orders', component: 'OrdersManagement', title: 'Pedidos', icon: 'shopping-cart', permissions: ['module:manage_data'] },
      { path: '/tables', component: 'TablesManagement', title: 'Mesas', icon: 'table', permissions: ['module:manage_data'] },
      { path: '/reservations', component: 'ReservationsManagement', title: 'Reservas', icon: 'calendar', permissions: ['module:manage_data'] },
      { path: '/kitchen', component: 'KitchenDisplay', title: 'Cocina (KDS)', icon: 'chef-hat', permissions: ['module:manage_data'] },
      { path: '/inventory', component: 'InventoryManagement', title: 'Inventario', icon: 'package', permissions: ['module:manage_data'] },
      { path: '/staff', component: 'StaffManagement', title: 'Personal', icon: 'users', permissions: ['module:configure'] },
      { path: '/reports', component: 'Reports', title: 'Reportes', icon: 'bar-chart', permissions: ['module:export'] },
      { path: '/settings', component: 'RestaurantSettings', title: 'Configuración', icon: 'settings', permissions: ['module:configure'] },
    ];
  }

  getComponents() {
    return [
      { name: 'RestaurantDashboard', path: './components/RestaurantDashboard', exports: ['RestaurantDashboard'], description: 'Dashboard principal con métricas en tiempo real' },
      { name: 'MenuManagement', path: './components/MenuManagement', exports: ['MenuManagement'], description: 'Gestión de categorías, items, variaciones y addons' },
      { name: 'OrdersManagement', path: './components/OrdersManagement', exports: ['OrdersManagement'], description: 'Gestión de pedidos (POS, online, delivery)' },
      { name: 'TablesManagement', path: './components/TablesManagement', exports: ['TablesManagement'], description: 'Plano de mesas, estados, QR codes' },
      { name: 'ReservationsManagement', path: './components/ReservationsManagement', exports: ['ReservationsManagement'], description: 'Calendario y gestión de reservas' },
      { name: 'KitchenDisplay', path: './components/KitchenDisplay', exports: ['KitchenDisplay'], description: 'Sistema KDS para cocina (Kitchen Display System)' },
      { name: 'InventoryManagement', path: './components/InventoryManagement', exports: ['InventoryManagement'], description: 'Control de stock, proveedores, alertas' },
      { name: 'StaffManagement', path: './components/StaffManagement', exports: ['StaffManagement'], description: 'Gestión de personal, turnos, permisos' },
      { name: 'Reports', path: './components/Reports', exports: ['Reports'], description: 'Reportes de ventas, productos, mesas, personal' },
      { name: 'RestaurantSettings', path: './components/RestaurantSettings', exports: ['RestaurantSettings'], description: 'Configuración del restaurante' },
      // Widgets para sitio web público
      { name: 'MenuWidget', path: './widgets/MenuWidget', exports: ['MenuWidget'], description: 'Widget de menú para embed en sitio web' },
      { name: 'ReservationWidget', path: './widgets/ReservationWidget', exports: ['ReservationWidget'], description: 'Widget de reservas para embed en sitio web' },
      { name: 'OrderWidget', path: './widgets/OrderWidget', exports: ['OrderWidget'], description: 'Widget de pedidos online para embed en sitio web' },
    ];
  }

  getHooks() {
    return [
      { name: 'useMenu', path: './hooks/useMenu', description: 'Hook para gestión de menú', dependencies: ['@tanstack/react-query'] },
      { name: 'useOrders', path: './hooks/useOrders', description: 'Hook para gestión de pedidos en tiempo real', dependencies: ['@tanstack/react-query', 'firebase/firestore'] },
      { name: 'useTables', path: './hooks/useTables', description: 'Hook para estado de mesas', dependencies: ['@tanstack/react-query'] },
      { name: 'useReservations', path: './hooks/useReservations', description: 'Hook para reservas', dependencies: ['@tanstack/react-query'] },
      { name: 'useKitchen', path: './hooks/useKitchen', description: 'Hook para KDS en tiempo real', dependencies: ['firebase/firestore'] },
      { name: 'useInventory', path: './hooks/useInventory', description: 'Hook para inventario', dependencies: ['@tanstack/react-query'] },
      { name: 'useStaff', path: './hooks/useStaff', description: 'Hook para personal', dependencies: ['@tanstack/react-query'] },
      { name: 'useReports', path: './hooks/useReports', description: 'Hook para reportes', dependencies: ['@tanstack/react-query'] },
    ];
  }

  getServices() {
    return [
      {
        name: 'MenuService',
        path: './services/MenuService',
        methods: [
          { name: 'createCategory', params: { data: 'Omit<MenuCategory, "id" | "createdAt" | "updatedAt">' }, returnType: 'Promise<MenuCategory>', description: 'Crear categoría de menú' },
          { name: 'updateCategory', params: { id: 'string', data: 'Partial<MenuCategory>' }, returnType: 'Promise<MenuCategory>', description: 'Actualizar categoría' },
          { name: 'deleteCategory', params: { id: 'string' }, returnType: 'Promise<void>', description: 'Eliminar categoría' },
          { name: 'createItem', params: { data: 'Omit<MenuItem, "id" | "createdAt" | "updatedAt">' }, returnType: 'Promise<MenuItem>', description: 'Crear item de menú' },
          { name: 'updateItem', params: { id: 'string', data: 'Partial<MenuItem>' }, returnType: 'Promise<MenuItem>', description: 'Actualizar item' },
          { name: 'toggleItemAvailability', params: { id: 'string', available: 'boolean' }, returnType: 'Promise<void>', description: 'Cambiar disponibilidad' },
          { name: 'reorderItems', params: { categoryId: 'string', itemIds: 'string[]' }, returnType: 'Promise<void>', description: 'Reordenar items' },
        ],
        dependencies: ['firebase/firestore', 'firebase-admin/firestore'],
      },
      {
        name: 'OrderService',
        path: './services/OrderService',
        methods: [
          { name: 'createOrder', params: { data: 'Omit<Order, "id" | "createdAt" | "updatedAt" | "timeline">' }, returnType: 'Promise<Order>', description: 'Crear pedido' },
          { name: 'updateOrderStatus', params: { id: 'string', status: 'Order["status"]', userId: 'string' }, returnType: 'Promise<Order>', description: 'Actualizar estado del pedido' },
          { name: 'addOrderItem', params: { orderId: 'string', item: 'Omit<OrderItem, "id">' }, returnType: 'Promise<Order>', description: 'Agregar item a pedido' },
          { name: 'removeOrderItem', params: { orderId: 'string', itemId: 'string' }, returnType: 'Promise<Order>', description: 'Quitar item de pedido' },
          { name: 'processPayment', params: { orderId: 'string', payment: 'Omit<Payment, "id" | "processedAt">' }, returnType: 'Promise<Order>', description: 'Procesar pago' },
          { name: 'getKitchenOrders', params: { station: 'string', status: 'string' }, returnType: 'Promise<Order[]>', description: 'Obtener pedidos para cocina' },
        ],
        dependencies: ['firebase/firestore', 'firebase-admin/firestore'],
      },
      {
        name: 'TableService',
        path: './services/TableService',
        methods: [
          { name: 'createTable', params: { data: 'Omit<Table, "id" | "createdAt" | "updatedAt">' }, returnType: 'Promise<Table>', description: 'Crear mesa' },
          { name: 'updateTableStatus', params: { id: 'string', status: 'Table["status"]' }, returnType: 'Promise<Table>', description: 'Actualizar estado mesa' },
          { name: 'generateQRCode', params: { tableId: 'string' }, returnType: 'Promise<string>', description: 'Generar QR para mesa' },
          { name: 'getFloorPlan', params: {}, returnType: 'Promise<Table[]>', description: 'Obtener plano de mesas' },
        ],
        dependencies: ['firebase/firestore', 'qrcode'],
      },
      {
        name: 'ReservationService',
        path: './services/ReservationService',
        methods: [
          { name: 'createReservation', params: { data: 'Omit<Reservation, "id" | "createdAt" | "updatedAt">' }, returnType: 'Promise<Reservation>', description: 'Crear reserva' },
          { name: 'updateReservation', params: { id: 'string', data: 'Partial<Reservation>' }, returnType: 'Promise<Reservation>', description: 'Actualizar reserva' },
          { name: 'cancelReservation', params: { id: 'string', reason: 'string' }, returnType: 'Promise<void>', description: 'Cancelar reserva' },
          { name: 'checkAvailability', params: { date: 'Date', time: 'string', partySize: 'number', duration: 'number' }, returnType: 'Promise<Table[]>', description: 'Verificar disponibilidad' },
          { name: 'getReservationsByDate', params: { date: 'Date' }, returnType: 'Promise<Reservation[]>', description: 'Obtener reservas del día' },
        ],
        dependencies: ['firebase/firestore'],
      },
      {
        name: 'InventoryService',
        path: './services/InventoryService',
        methods: [
          { name: 'createItem', params: { data: 'Omit<InventoryItem, "id" | "createdAt" | "updatedAt">' }, returnType: 'Promise<InventoryItem>', description: 'Crear item de inventario' },
          { name: 'updateStock', params: { id: 'string', quantity: 'number', operation: '"add" | "subtract" | "set"' }, returnType: 'Promise<InventoryItem>', description: 'Actualizar stock' },
          { name: 'checkLowStock', params: {}, returnType: 'Promise<InventoryItem[]>', description: 'Verificar items con stock bajo' },
          { name: 'recordWaste', params: { itemId: 'string', quantity: 'number', reason: 'string' }, returnType: 'Promise<void>', description: 'Registrar merma' },
        ],
        dependencies: ['firebase/firestore'],
      },
      {
        name: 'ReportsService',
        path: './services/ReportsService',
        methods: [
          { name: 'getSalesReport', params: { startDate: 'Date', endDate: 'Date', groupBy: '"day" | "week" | "month"' }, returnType: 'Promise<any[]>', description: 'Reporte de ventas' },
          { name: 'getTopProducts', params: { startDate: 'Date', endDate: 'Date', limit: 'number' }, returnType: 'Promise<any[]>', description: 'Productos más vendidos' },
          { name: 'getTableTurnover', params: { startDate: 'Date', endDate: 'Date' }, returnType: 'Promise<any[]>', description: 'Rotación de mesas' },
          { name: 'getStaffPerformance', params: { startDate: 'Date', endDate: 'Date' }, returnType: 'Promise<any[]>', description: 'Rendimiento del personal' },
          { name: 'getInventoryReport', params: {}, returnType: 'Promise<any[]>', description: 'Reporte de inventario' },
        ],
        dependencies: ['firebase/firestore', 'firebase-admin/firestore'],
      },
    ];
  }

  getTypes() {
    return [
      { name: 'MenuCategory', definition: 'interface MenuCategory { id: string; name: string; description?: string; image?: string; sortOrder: number; isActive: boolean; createdAt: Date; updatedAt: Date; }', description: 'Categoría del menú' },
      { name: 'MenuItem', definition: 'interface MenuItem { id: string; categoryId: string; name: string; description: string; price: number; currency: string; image?: string; allergens: string[]; dietaryTags: string[]; prepTime: number; isAvailable: boolean; isFeatured: boolean; sortOrder: number; inventory?: { track: boolean; quantity?: number; unit?: string }; variations?: MenuVariation[]; addons?: MenuAddon[]; createdAt: Date; updatedAt: Date; }', description: 'Item del menú' },
      { name: 'MenuVariation', definition: 'interface MenuVariation { id: string; name: string; priceAdjustment: number; isDefault: boolean; }', description: 'Variación de item (ej: tamaño, picante)' },
      { name: 'MenuAddon', definition: 'interface MenuAddon { id: string; name: string; price: number; required: boolean; maxQuantity: number; }', description: 'Adicional opcional' },
      { name: 'Table', definition: 'interface Table { id: string; number: string; name?: string; capacity: number; zone: string; status: "free" | "occupied" | "reserved" | "cleaning" | "maintenance"; qrCode?: string; position?: { x: number; y: number }; createdAt: Date; updatedAt: Date; }', description: 'Mesa del restaurante' },
      { name: 'Reservation', definition: 'interface Reservation { id: string; customerId: string; tableId?: string; status: "pending" | "confirmed" | "seated" | "completed" | "cancelled" | "no_show"; partySize: number; date: Date; time: string; duration: number; specialRequests?: string; source: "walkin" | "phone" | "online" | "widget"; assignedStaffId?: string; createdAt: Date; updatedAt: Date; }', description: 'Reserva de mesa' },
      { name: 'Order', definition: 'interface Order { id: string; tenantId: string; customerId?: string; tableId?: string; type: "dine_in" | "takeout" | "delivery" | "drive_thru"; status: "pending" | "confirmed" | "preparing" | "ready" | "served" | "paid" | "cancelled"; items: OrderItem[]; totals: OrderTotals; payment?: Payment; timeline: OrderTimelineEvent[]; notes?: string; source: "pos" | "online" | "kiosk" | "widget"; createdAt: Date; updatedAt: Date; }', description: 'Pedido' },
      { name: 'OrderItem', definition: 'interface OrderItem { id: string; menuItemId: string; name: string; quantity: number; unitPrice: number; totalPrice: number; variations: { name: string; priceAdjustment: number }[]; addons: { id: string; name: string; price: number }[]; status: "pending" | "preparing" | "ready" | "served" | "cancelled"; notes?: string; kitchenStation?: string; }', description: 'Item de pedido' },
      { name: 'InventoryItem', definition: 'interface InventoryItem { id: string; name: string; sku: string; category: string; unit: string; currentStock: number; minStock: number; maxStock?: number; cost: number; supplierId?: string; batchTracking: boolean; expiryTracking: boolean; location?: string; createdAt: Date; updatedAt: Date; }', description: 'Item de inventario' },
      { name: 'Staff', definition: 'interface Staff { id: string; profile: { firstName: string; lastName: string; email: string; phone?: string; avatar?: string; position: string; department: string; }; schedule: { timezone: string; workingHours: { day: number; start: string; end: string; enabled: boolean }[]; exceptions: { date: Date; reason: string; hours?: { start: string; end: string } }[]; }; permissions: string[]; metrics: { totalOrders: number; totalSales: number; avgRating: number; thisMonth: { orders: number; sales: number; }; }; status: "active" | "inactive" | "on_leave"; hireDate: Date; createdAt: Date; updatedAt: Date; }', description: 'Personal del restaurante' },
    ];
  }

  getDataSchema() {
    return [
      {
        collection: 'menuCategories',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'description', type: 'string', required: false },
          { name: 'image', type: 'string', required: false },
          { name: 'sortOrder', type: 'number', required: true },
          { name: 'isActive', type: 'boolean', required: true },
        ],
      },
      {
        collection: 'menuItems',
        fields: [
          { name: 'categoryId', type: 'reference', required: true },
          { name: 'name', type: 'string', required: true },
          { name: 'description', type: 'string', required: true },
          { name: 'price', type: 'number', required: true },
          { name: 'currency', type: 'string', required: true },
          { name: 'image', type: 'string', required: false },
          { name: 'allergens', type: 'array', required: false },
          { name: 'dietaryTags', type: 'array', required: false },
          { name: 'prepTime', type: 'number', required: true },
          { name: 'isAvailable', type: 'boolean', required: true },
          { name: 'isFeatured', type: 'boolean', required: false },
          { name: 'sortOrder', type: 'number', required: true },
        ],
      },
      {
        collection: 'tables',
        fields: [
          { name: 'number', type: 'string', required: true },
          { name: 'name', type: 'string', required: false },
          { name: 'capacity', type: 'number', required: true },
          { name: 'zone', type: 'string', required: true },
          { name: 'status', type: 'string', required: true },
          { name: 'qrCode', type: 'string', required: false },
          { name: 'position', type: 'map', required: false },
        ],
      },
      {
        collection: 'reservations',
        fields: [
          { name: 'customerId', type: 'reference', required: true },
          { name: 'tableId', type: 'reference', required: false },
          { name: 'status', type: 'string', required: true },
          { name: 'partySize', type: 'number', required: true },
          { name: 'date', type: 'date', required: true },
          { name: 'time', type: 'string', required: true },
          { name: 'duration', type: 'number', required: true },
          { name: 'source', type: 'string', required: true },
        ],
      },
      {
        collection: 'orders',
        fields: [
          { name: 'customerId', type: 'reference', required: false },
          { name: 'tableId', type: 'reference', required: false },
          { name: 'type', type: 'string', required: true },
          { name: 'status', type: 'string', required: true },
          { name: 'totals', type: 'map', required: true },
          { name: 'source', type: 'string', required: true },
        ],
      },
      {
        collection: 'inventory',
        fields: [
          { name: 'name', type: 'string', required: true },
          { name: 'sku', type: 'string', required: true },
          { name: 'category', type: 'string', required: true },
          { name: 'unit', type: 'string', required: true },
          { name: 'currentStock', type: 'number', required: true },
          { name: 'minStock', type: 'number', required: true },
          { name: 'cost', type: 'number', required: true },
        ],
      },
      {
        collection: 'staff',
        fields: [
          { name: 'profile', type: 'map', required: true },
          { name: 'schedule', type: 'map', required: true },
          { name: 'permissions', type: 'array', required: true },
          { name: 'status', type: 'string', required: true },
        ],
      },
    ];
  }

  // ============================================
  // RESTAURANT-SPECIFIC METHODS
  // ============================================

  async getDashboardMetrics(): Promise<{
    todayOrders: number;
    todayRevenue: number;
    activeTables: number;
    pendingReservations: number;
    lowStockItems: number;
    avgTicket: number;
  }> {
    // Implementation would query Firestore
    return {
      todayOrders: 0,
      todayRevenue: 0,
      activeTables: 0,
      pendingReservations: 0,
      lowStockItems: 0,
      avgTicket: 0,
    };
  }

  async getKitchenQueue(station?: string): Promise<Order[]> {
    // Implementation would query Firestore for orders in kitchen
    return [];
  }

  async getTableStatus(): Promise<Table[]> {
    // Implementation would query Firestore
    return [];
  }
}

// ============================================
// REGISTER MODULE
// ============================================

registerModule('restaurante', {
  create: (tenantId: string, config?: Partial<any>) => new RestauranteModule(tenantId, config),
});

// ============================================
// MODULE DEFINITION FOR REGISTRY
// ============================================

export const restauranteModuleDefinition: SaasModule = createBaseModuleDefinition({
  id: 'restaurante',
  giro: 'restaurante',
  name: 'Módulo Restaurante',
  version: '1.0.0',
  description: 'Gestión completa para restaurantes: menú, pedidos, mesas, reservas, cocina e inventario',
  entryPoint: '/dashboard',
  routes: [
    { path: '/dashboard', component: 'RestaurantDashboard', title: 'Dashboard', icon: 'layout-dashboard', permissions: ['module:read'], layout: 'default' },
    { path: '/menu', component: 'MenuManagement', title: 'Menú', icon: 'menu', permissions: ['module:manage_data'], layout: 'default' },
    { path: '/orders', component: 'OrdersManagement', title: 'Pedidos', icon: 'shopping-cart', permissions: ['module:manage_data'], layout: 'default' },
    { path: '/tables', component: 'TablesManagement', title: 'Mesas', icon: 'table', permissions: ['module:manage_data'], layout: 'default' },
    { path: '/reservations', component: 'ReservationsManagement', title: 'Reservas', icon: 'calendar', permissions: ['module:manage_data'], layout: 'default' },
    { path: '/kitchen', component: 'KitchenDisplay', title: 'Cocina (KDS)', icon: 'chef-hat', permissions: ['module:manage_data'], layout: 'fullscreen' },
    { path: '/inventory', component: 'InventoryManagement', title: 'Inventario', icon: 'package', permissions: ['module:manage_data'], layout: 'default' },
    { path: '/staff', component: 'StaffManagement', title: 'Personal', icon: 'users', permissions: ['module:configure'], layout: 'default' },
    { path: '/reports', component: 'Reports', title: 'Reportes', icon: 'bar-chart', permissions: ['module:export'], layout: 'default' },
    { path: '/settings', component: 'RestaurantSettings', title: 'Configuración', icon: 'settings', permissions: ['module:configure'], layout: 'default' },
  ],
  components: [
    { name: 'RestaurantDashboard', path: './components/RestaurantDashboard', exports: ['RestaurantDashboard'], description: 'Dashboard principal con métricas en tiempo real' },
    { name: 'MenuManagement', path: './components/MenuManagement', exports: ['MenuManagement'], description: 'Gestión de categorías, items, variaciones y addons' },
    { name: 'OrdersManagement', path: './components/OrdersManagement', exports: ['OrdersManagement'], description: 'Gestión de pedidos (POS, online, delivery)' },
    { name: 'TablesManagement', path: './components/TablesManagement', exports: ['TablesManagement'], description: 'Plano de mesas, estados, QR codes' },
    { name: 'ReservationsManagement', path: './components/ReservationsManagement', exports: ['ReservationsManagement'], description: 'Calendario y gestión de reservas' },
    { name: 'KitchenDisplay', path: './components/KitchenDisplay', exports: ['KitchenDisplay'], description: 'Sistema KDS para cocina' },
    { name: 'InventoryManagement', path: './components/InventoryManagement', exports: ['InventoryManagement'], description: 'Control de stock, proveedores, alertas' },
    { name: 'StaffManagement', path: './components/StaffManagement', exports: ['StaffManagement'], description: 'Gestión de personal, turnos, permisos' },
    { name: 'Reports', path: './components/Reports', exports: ['Reports'], description: 'Reportes de ventas, productos, mesas, personal' },
    { name: 'RestaurantSettings', path: './components/RestaurantSettings', exports: ['RestaurantSettings'], description: 'Configuración del restaurante' },
  ],
  hooks: [
    { name: 'useMenu', path: './hooks/useMenu', description: 'Hook para gestión de menú', dependencies: ['@tanstack/react-query'] },
    { name: 'useOrders', path: './hooks/useOrders', description: 'Hook para gestión de pedidos en tiempo real', dependencies: ['@tanstack/react-query', 'firebase/firestore'] },
    { name: 'useTables', path: './hooks/useTables', description: 'Hook para estado de mesas', dependencies: ['@tanstack/react-query'] },
    { name: 'useReservations', path: './hooks/useReservations', description: 'Hook para reservas', dependencies: ['@tanstack/react-query'] },
    { name: 'useKitchen', path: './hooks/useKitchen', description: 'Hook para KDS en tiempo real', dependencies: ['firebase/firestore'] },
  ],
  services: [
    { name: 'MenuService', path: './services/MenuService', methods: [], dependencies: ['firebase/firestore'] },
    { name: 'OrderService', path: './services/OrderService', methods: [], dependencies: ['firebase/firestore'] },
    { name: 'TableService', path: './services/TableService', methods: [], dependencies: ['firebase/firestore'] },
    { name: 'ReservationService', path: './services/ReservationService', methods: [], dependencies: ['firebase/firestore'] },
    { name: 'InventoryService', path: './services/InventoryService', methods: [], dependencies: ['firebase/firestore'] },
    { name: 'ReportsService', path: './services/ReportsService', methods: [], dependencies: ['firebase/firestore'] },
  ],
  types: [
    { name: 'MenuCategory', definition: 'interface MenuCategory {...}', description: 'Categoría del menú' },
    { name: 'MenuItem', definition: 'interface MenuItem {...}', description: 'Item del menú' },
    { name: 'Table', definition: 'interface Table {...}', description: 'Mesa del restaurante' },
    { name: 'Reservation', definition: 'interface Reservation {...}', description: 'Reserva de mesa' },
    { name: 'Order', definition: 'interface Order {...}', description: 'Pedido' },
    { name: 'InventoryItem', definition: 'interface InventoryItem {...}', description: 'Item de inventario' },
  ],
  config: {
    settingsSchema: {
      type: 'object',
      properties: {
        ...require('../plantilla-base').baseModuleConfig.settingsSchema.properties,
        restaurantName: { type: 'string' },
        address: { type: 'string' },
        phone: { type: 'string' },
        email: { type: 'string' },
        timezone: { type: 'string', default: 'America/Mexico_City' },
        currency: { type: 'string', default: 'MXN' },
        taxRate: { type: 'number', default: 0.16 },
        serviceChargeRate: { type: 'number', default: 0.10 },
        openingHours: {
          type: 'object',
          properties: {
            monday: { type: 'object', properties: { open: { type: 'string' }, close: { type: 'string' }, closed: { type: 'boolean' } } },
            tuesday: { type: 'object', properties: { open: { type: 'string' }, close: { type: 'string' }, closed: { type: 'boolean' } } },
            wednesday: { type: 'object', properties: { open: { type: 'string' }, close: { type: 'string' }, closed: { type: 'boolean' } } },
            thursday: { type: 'object', properties: { open: { type: 'string' }, close: { type: 'string' }, closed: { type: 'boolean' } } },
            friday: { type: 'object', properties: { open: { type: 'string' }, close: { type: 'string' }, closed: { type: 'boolean' } } },
            saturday: { type: 'object', properties: { open: { type: 'string' }, close: { type: 'string' }, closed: { type: 'boolean' } } },
            sunday: { type: 'object', properties: { open: { type: 'string' }, close: { type: 'string' }, closed: { type: 'boolean' } } },
          },
        },
        kitchenStations: { type: 'array', items: { type: 'string' } },
        printers: { type: 'array', items: { type: 'object' } },
        pos: { type: 'object', properties: { enabled: { type: 'boolean' }, provider: { type: 'string' } } },
      },
    },
    defaultSettings: {
      ...require('../plantilla-base').baseModuleConfig.defaultSettings,
      restaurantName: '',
      address: '',
      phone: '',
      email: '',
      timezone: 'America/Mexico_City',
      currency: 'MXN',
      taxRate: 0.16,
      serviceChargeRate: 0.10,
      openingHours: {},
      kitchenStations: ['grill', 'fryer', 'salad', 'dessert', 'bar'],
      printers: [],
      pos: { enabled: false, provider: '' },
    },
    featureFlags: {
      ...require('../plantilla-base').baseModuleConfig.featureFlags,
      onlineOrdering: true,
      reservations: true,
      kds: true,
      inventory: true,
      loyalty: false,
      multiLocation: false,
    },
    limits: {
      ...require('../plantilla-base').baseModuleConfig.limits,
      maxMenuItems: 500,
      maxCategories: 50,
      maxTables: 100,
      maxStaff: 50,
    },
  },
  dependencies: [],
  permissions: [
    ...require('../plantilla-base').basePermissions,
    { id: 'restaurant:pos', name: 'Usar POS', description: 'Acceso al punto de venta', roles: ['super_admin', 'business_owner', 'business_staff'], resource: 'pos', actions: ['read', 'create', 'update'] },
    { id: 'restaurant:kds', name: 'Ver cocina (KDS)', description: 'Acceso al sistema de cocina', roles: ['super_admin', 'business_owner', 'business_staff'], resource: 'kds', actions: ['read', 'update'] },
    { id: 'restaurant:inventory', name: 'Gestionar inventario', description: 'Control de stock y proveedores', roles: ['super_admin', 'business_owner'], resource: 'inventory', actions: ['create', 'read', 'update', 'delete'] },
    { id: 'restaurant:reports', name: 'Ver reportes', description: 'Acceso a reportes y analytics', roles: ['super_admin', 'business_owner'], resource: 'reports', actions: ['read', 'export'] },
  ],
});

export default RestauranteModule;