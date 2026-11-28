export type Language = 'en' | 'hi';

export type UserRole = 'Owner' | 'Staff';

export type AppTab =
  | 'dashboard'
  | 'tables'
  | 'menu'
  | 'kitchen'
  | 'expenses'
  | 'staff'
  | 'reports'
  | 'history'
  | 'settings';

export interface MenuItem {
  id: number;
  cat: string;
  name: string;
  price: number;
  full: number | null;
  desc: string;
}

export interface OrderItem {
  menuId: number;
  name: string;
  price: number;
  qty: number;
  size: '' | 'Half' | 'Full';
  addedAt: string;
}

export type PaymentMethod = 'Cash' | 'UPI' | null;
export type OrderStatus = 'open' | 'settled' | 'closed';
export type DiscountType = 'amount' | 'percent';

export interface Order {
  id: number;
  table: number;
  items: OrderItem[];
  date: string;
  time: string;
  status: OrderStatus;
  payment: PaymentMethod;
  discountType?: DiscountType;
  discountValue?: number;
  gstRate?: number;
}

export interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
  note: string;
  date: string;
  time: string;
}

export interface StaffAdvance {
  id: number;
  amount: number;
  date: string;
  note: string;
}

export interface StaffSalaryPayment {
  id: number;
  cashAmount: number;
  advanceDeduction: number;
  month: string;
  date: string;
  note: string;
}

export interface StaffMember {
  id: number;
  name: string;
  role: string;
  phone: string;
  salary: number;
  advances: StaffAdvance[];
  salaryPayments: StaffSalaryPayment[];
}

export interface RestaurantAppState {
  menu: MenuItem[];
  orders: Order[];
  active: Record<number, Order>;
  nextOrderId: number;
  expenses: Expense[];
  staff: StaffMember[];
  language: Language;
}
