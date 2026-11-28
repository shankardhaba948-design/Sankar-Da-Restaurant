import { MenuItem, Order, StaffMember } from '../types';

type SeedRow = [string, string, number, (number | '')?, string?];

const MENU_SEED_ROWS: SeedRow[] = [
  ['ROYAL MAIN COURSE', 'Shahi Paneer', 169, 309],
  ['ROYAL MAIN COURSE', 'Kadahi Paneer', 189],
  ['ROYAL MAIN COURSE', 'Paneer Butter Masala', 199],
  ['ROYAL MAIN COURSE', 'Paneer Bhurji', 189],
  ['ROYAL MAIN COURSE', 'Palak Paneer', 199],
  ['ROYAL MAIN COURSE', 'Aloo Matar', 149],
  ['ROYAL MAIN COURSE', 'Matar Paneer', 219],
  ['ROYAL MAIN COURSE', 'Matar Mushroom', 249],
  ['ROYAL MAIN COURSE', 'Punjabi Chole', 99],
  ['ROYAL MAIN COURSE', 'Mix Veg', 139],

  ['DAL & INDIAN SPECIALS', 'Dal Tadka', 199],
  ['DAL & INDIAN SPECIALS', 'Dal Fry', 199],
  ['DAL & INDIAN SPECIALS', 'Dal Handi', 229],
  ['DAL & INDIAN SPECIALS', 'Aloo Jeera', 129],
  ['DAL & INDIAN SPECIALS', 'Aloo Gobhi', 149],
  ['DAL & INDIAN SPECIALS', 'Bhindi Fry', 219],
  ['DAL & INDIAN SPECIALS', 'Bhindi Masala', 249],

  ['RICE & BIRYANI', 'Steamed Rice', 79, 129],
  ['RICE & BIRYANI', 'Jeera Rice', 89],
  ['RICE & BIRYANI', 'Pulao (Matar)', 99],
  ['RICE & BIRYANI', 'Pulao (Veg.)', 109],
  ['RICE & BIRYANI', 'Pulao (Paneer)', 129],
  ['RICE & BIRYANI', 'Veg Biryani', 139],
  ['RICE & BIRYANI', 'Shankar Biryani', 179],

  ['FRESHLY BAKED BREADS', 'Tawa Roti (Plain)', 20],
  ['FRESHLY BAKED BREADS', 'Tawa Roti (Butter)', 25],
  ['FRESHLY BAKED BREADS', 'Tawa Paratha (Ajwain Salt)', 39],
  ['FRESHLY BAKED BREADS', 'Plain Paratha', 29],

  ['SIDES', 'Plain Papad', 19],
  ['SIDES', 'Masala Papad', 49],
  ['SIDES', 'Green Salad', 49],
  ['SIDES', 'Raita (Boondi)', 79],
  ['SIDES', 'Raita (Veg.)', 89],
  ['SIDES', 'Plain Curd', 49],

  ['SWEET ENDINGS', 'Gulab Jamun (2 pcs)', 59],
  ['SWEET ENDINGS', 'Gulab Jamun + Ice Cream (2 pcs)', 79],
  ['SWEET ENDINGS', 'Kheer', 79],
  ['SWEET ENDINGS', 'Choice of Ice Cream (1 scoop)', 49],

  ['THALI SPECIALS', 'Ghar Ki Thali', 189, '', '4 Tawa Roti, Seasonal Veg, Dal Fry, Steamed Rice & Salad'],
  ['THALI SPECIALS', 'Vrat Ahar', 179, '', 'Sabudana Khichdi / Jeera Aloo'],
  ['THALI SPECIALS', 'Vrat Thali', 219, '', 'Sabudana Khichdi, Kheer, 4 Kuttu Puri & Aloo Rasa'],

  ['SPECIAL THALI & UNLIMITED SERVICE', 'Sankar Ki Special Thali', 249, '', '4 Tawa Butter Roti, Paneer Butter Masala, Mix Veg, Dal Tadka, Green Salad, Raita, Papad, Pickle & Gulab Jamun'],
  ['SPECIAL THALI & UNLIMITED SERVICE', 'Unlimited Thali Service', 999, '', 'Unlimited Thali Service, 4 Quarter Plate, 4 Bowls, Spoon'],

  ['BEVERAGES & REFRESHMENTS', 'Hot Coffee', 39],
  ['BEVERAGES & REFRESHMENTS', 'Tea', 29],
  ['BEVERAGES & REFRESHMENTS', 'Green Tea', 39],
  ['BEVERAGES & REFRESHMENTS', 'Black Coffee', 39],
  ['BEVERAGES & REFRESHMENTS', 'Cold Drink', 0, '', 'MRP'],
  ['BEVERAGES & REFRESHMENTS', 'Lassi', 79],
  ['BEVERAGES & REFRESHMENTS', 'Cold Coffee (Plain)', 89],
  ['BEVERAGES & REFRESHMENTS', 'Chips', 59],
  ['BEVERAGES & REFRESHMENTS', 'Jal Jeera', 49],

  ['SOUTH INDIAN', 'Plain Dosa', 129],
  ['SOUTH INDIAN', 'Onion Dosa', 139],
  ['SOUTH INDIAN', 'Masala Dosa', 149],
  ['SOUTH INDIAN', 'Paneer Dosa', 179],
  ['SOUTH INDIAN', 'Idli Sambhar', 119],
  ['SOUTH INDIAN', 'Onion Uttappam', 139],
  ['SOUTH INDIAN', 'Tomato Uttappam', 139],
  ['SOUTH INDIAN', 'Mix Veg Uttappam', 139],
  ['SOUTH INDIAN', 'Paneer Uttappam', 179],

  ['ANYTIME MUNCHIES', 'French Fries (Salted)', 89],
  ['ANYTIME MUNCHIES', 'French Fries (Masala)', 119],
  ['ANYTIME MUNCHIES', 'Honey Chilli Potato', 229],
  ['ANYTIME MUNCHIES', 'Potato Pakoda', 119],
  ['ANYTIME MUNCHIES', 'Paneer Pakoda', 139],

  ['SNACKS & QUICK BITES', 'Mix Pakoda', 139],
  ['SNACKS & QUICK BITES', 'Plain Maggi', 79],
  ['SNACKS & QUICK BITES', 'Veg Maggi', 89],
  ['SNACKS & QUICK BITES', 'Chole Bhature', 159],
  ['SNACKS & QUICK BITES', 'Puri Bhaji (5 Puris)', 119],
  ['SNACKS & QUICK BITES', 'Aloo Paratha', 119],
  ['SNACKS & QUICK BITES', 'Gobhi Paratha', 139],
  ['SNACKS & QUICK BITES', 'Onion Paratha', 119],
  ['SNACKS & QUICK BITES', 'Mixed Paratha', 139],
  ['SNACKS & QUICK BITES', 'Paneer Paratha', 139],
  ['SNACKS & QUICK BITES', 'Poha', 89],
  ['SNACKS & QUICK BITES', 'Sandwich', 119],
  ['SNACKS & QUICK BITES', 'Bread Butter Jam (4 pcs)', 119],
  ['SNACKS & QUICK BITES', 'Pav Bhaji', 129],

  ['INDO-CHINESE APPETIZERS', 'Chilli Paneer (Dry)', 149, 249],
  ['INDO-CHINESE APPETIZERS', 'Chilli Paneer (Gravy)', 159, 269],
  ['INDO-CHINESE APPETIZERS', 'Veg Manchurian (Dry)', 139, 229],
  ['INDO-CHINESE APPETIZERS', 'Hakka Noodles', 119, 199],
  ['INDO-CHINESE APPETIZERS', 'Paneer Chow Mein', 129, 229],
  ['INDO-CHINESE APPETIZERS', 'Veg Manchurian (Gravy)', 139, 239],
  ['INDO-CHINESE APPETIZERS', 'Veg Chow Mein', 109, 189],
  ['INDO-CHINESE APPETIZERS', 'Veg Fried Rice', 119, 199],
  ['INDO-CHINESE APPETIZERS', 'Paneer Fried Rice', 139, 219],
  ['INDO-CHINESE APPETIZERS', 'Chilli Mushroom', 139, 249],

  ['SOUL-WARMING SOUPS', 'Tomato Soup', 129],
  ['SOUL-WARMING SOUPS', 'Hot and Sour Soup', 129],
  ['SOUL-WARMING SOUPS', 'Veg Manchow Soup', 149],
];

export function createInitialMenu(): MenuItem[] {
  return MENU_SEED_ROWS.map((r, i) => ({
    id: i,
    cat: r[0],
    name: r[1],
    price: r[2],
    full: typeof r[3] === 'number' ? r[3] : null,
    desc: r[4] || '',
  }));
}

export function money(n: number | undefined | null): string {
  return '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

export function todayStr(): string {
  return new Date().toLocaleDateString('en-CA');
}

export function timeStr(): string {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function monthKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function subtotal(order: Pick<Order, 'items'>): number {
  return (order.items || []).reduce((s, x) => s + Number(x.price || 0) * Number(x.qty || 0), 0);
}

export function discountAmount(order: Pick<Order, 'items' | 'discountType' | 'discountValue'>): number {
  const sub = subtotal(order);
  const v = Number(order.discountValue || 0);
  if (order.discountType === 'percent') {
    return Math.min(sub, Math.max(0, (sub * v) / 100));
  }
  return Math.min(sub, Math.max(0, v));
}

export function taxAmount(order: Pick<Order, 'items' | 'discountType' | 'discountValue' | 'gstRate'>): number {
  return Math.max(0, ((subtotal(order) - discountAmount(order)) * Number(order.gstRate || 0)) / 100);
}

export function grandTotal(order: Pick<Order, 'items' | 'discountType' | 'discountValue' | 'gstRate'>): number {
  return Math.max(0, subtotal(order) - discountAmount(order) + taxAmount(order));
}

export function staffInit(s: StaffMember): StaffMember {
  return {
    ...s,
    advances: Array.isArray(s.advances) ? s.advances : [],
    salaryPayments: Array.isArray(s.salaryPayments) ? s.salaryPayments : [],
  };
}

export function staffAdvanceTotal(s: StaffMember): number {
  return (s.advances || []).reduce((a, x) => a + Number(x.amount || 0), 0);
}

export function staffAdvanceRecovered(s: StaffMember): number {
  return (s.salaryPayments || []).reduce((a, x) => a + Number(x.advanceDeduction || 0), 0);
}

export function staffAdvanceBalance(s: StaffMember): number {
  return Math.max(0, staffAdvanceTotal(s) - staffAdvanceRecovered(s));
}

export function staffMonthSettled(s: StaffMember, targetMonth = monthKey()): number {
  return (s.salaryPayments || [])
    .filter((x) => x.month === targetMonth)
    .reduce((a, x) => a + Number(x.cashAmount || 0) + Number(x.advanceDeduction || 0), 0);
}

export function staffSalaryDue(s: StaffMember, targetMonth = monthKey()): number {
  return Math.max(0, Number(s.salary || 0) - staffMonthSettled(s, targetMonth));
}
