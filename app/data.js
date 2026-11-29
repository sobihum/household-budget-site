// Seed data for the Hartono family's November 2026 ledger.
// Every figure is the family's own: salaries, rent, school fees, the weekly
// shop at Super Indo and Pasar Minggu, GoRide rides and bensin. The store
// derives every total from these rows, so the numbers on screen always add up.

export const HOUSEHOLD = {
  name: 'The Hartono Family',
  city: 'Jakarta',
  members: 'Dimas & Sari, Nadia (9) and Bimo (6)',
  year: 2026,
  month: 11, // November
  today: '2026-11-28',
  note: 'Two salaries, one kontrakan in Tebet, two kids in school. This ledger is their November so far — 28 days in, 2 days to go.',
};

export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', kind: 'need', color: '#2d5a3d' },
  { id: 'dining', name: 'Dining out', kind: 'want', color: '#bc4b1f' },
  { id: 'transport', name: 'Transport', kind: 'need', color: '#4a7fa5' },
  { id: 'utilities', name: 'Utilities', kind: 'need', color: '#a97b12' },
  { id: 'housing', name: 'Housing', kind: 'need', color: '#6b4fa1' },
  { id: 'school', name: 'School & kids', kind: 'need', color: '#3e7a6e' },
  { id: 'health', name: 'Health', kind: 'need', color: '#b3382e' },
  { id: 'fun', name: 'Fun & treats', kind: 'want', color: '#c98a2e' },
];

export const BUDGETS = [
  { category: 'groceries', limit: 3200000 },
  { category: 'dining', limit: 1200000 },
  { category: 'transport', limit: 1500000 },
  { category: 'utilities', limit: 1100000 },
  { category: 'housing', limit: 4500000 },
  { category: 'school', limit: 2000000 },
  { category: 'health', limit: 600000 },
  { category: 'fun', limit: 800000 },
];

export const TRANSACTIONS = [
  // Income — 1 November, payday.
  { id: 't01', date: '2026-11-01', desc: 'Salary — Dimas (PT Nusantara Logistics)', category: 'income', amount: 11500000, type: 'income' },
  { id: 't02', date: '2026-11-01', desc: 'Salary — Sari (Sekolah Pelita Bangsa)', category: 'income', amount: 6900000, type: 'income' },
  // Transport
  { id: 't03', date: '2026-11-01', desc: 'Bensin Pertalite', category: 'transport', amount: 150000, type: 'expense' },
  { id: 't04', date: '2026-11-04', desc: 'GoRide to the office', category: 'transport', amount: 22000, type: 'expense' },
  { id: 't05', date: '2026-11-06', desc: 'GoRide — Sari to school', category: 'transport', amount: 19500, type: 'expense' },
  { id: 't06', date: '2026-11-08', desc: 'Parking — Grand Indonesia', category: 'transport', amount: 15000, type: 'expense' },
  { id: 't07', date: '2026-11-10', desc: 'Bensin Pertalite', category: 'transport', amount: 150000, type: 'expense' },
  { id: 't08', date: '2026-11-13', desc: 'GoRide to the office', category: 'transport', amount: 24000, type: 'expense' },
  { id: 't09', date: '2026-11-15', desc: 'Toll — Jagorawi', category: 'transport', amount: 32000, type: 'expense' },
  { id: 't10', date: '2026-11-17', desc: 'GoRide — Sari to school', category: 'transport', amount: 21000, type: 'expense' },
  { id: 't11', date: '2026-11-20', desc: 'Bensin Pertalite', category: 'transport', amount: 150000, type: 'expense' },
  { id: 't12', date: '2026-11-22', desc: 'GoRide to the office', category: 'transport', amount: 18500, type: 'expense' },
  { id: 't13', date: '2026-11-24', desc: 'Parking — Pasar Minggu', category: 'transport', amount: 10000, type: 'expense' },
  { id: 't14', date: '2026-11-27', desc: 'GoRide — Sari to school', category: 'transport', amount: 23000, type: 'expense' },
  { id: 't15', date: '2026-11-28', desc: 'Bensin Pertalite', category: 'transport', amount: 150000, type: 'expense' },
  // Groceries
  { id: 't16', date: '2026-11-02', desc: 'Super Indo — weekly shop', category: 'groceries', amount: 486500, type: 'expense' },
  { id: 't17', date: '2026-11-05', desc: 'Pasar Minggu — vegetables & fruit', category: 'groceries', amount: 212000, type: 'expense' },
  { id: 't18', date: '2026-11-09', desc: 'Super Indo — weekly shop', category: 'groceries', amount: 523750, type: 'expense' },
  { id: 't19', date: '2026-11-12', desc: 'Sayurbox — delivery', category: 'groceries', amount: 188000, type: 'expense' },
  { id: 't20', date: '2026-11-16', desc: 'Super Indo — weekly shop', category: 'groceries', amount: 461200, type: 'expense' },
  { id: 't21', date: '2026-11-19', desc: 'Pasar Minggu — vegetables & fruit', category: 'groceries', amount: 176500, type: 'expense' },
  { id: 't22', date: '2026-11-23', desc: 'Super Indo — weekly shop', category: 'groceries', amount: 498300, type: 'expense' },
  { id: 't23', date: '2026-11-26', desc: 'Sayurbox — delivery', category: 'groceries', amount: 154000, type: 'expense' },
  // Dining out
  { id: 't24', date: '2026-11-03', desc: 'Warteg Bahari — lunch', category: 'dining', amount: 45000, type: 'expense' },
  { id: 't25', date: '2026-11-07', desc: 'KFC Cikini — family dinner', category: 'dining', amount: 128000, type: 'expense' },
  { id: 't26', date: '2026-11-11', desc: 'Bakso Pakde — lunch', category: 'dining', amount: 62000, type: 'expense' },
  { id: 't27', date: '2026-11-14', desc: 'Pizza Hut — Nadia’s birthday treat', category: 'dining', amount: 214000, type: 'expense' },
  { id: 't28', date: '2026-11-18', desc: 'Soto Ayam Lamongan', category: 'dining', amount: 38000, type: 'expense' },
  { id: 't29', date: '2026-11-21', desc: 'McDonald’s — kids’ meal', category: 'dining', amount: 96500, type: 'expense' },
  { id: 't30', date: '2026-11-25', desc: 'Nasi Padang Sederhana', category: 'dining', amount: 87000, type: 'expense' },
  { id: 't31', date: '2026-11-27', desc: 'Kopi Kenangan — two iced coffees', category: 'dining', amount: 54000, type: 'expense' },
  // Housing
  { id: 't32', date: '2026-11-05', desc: 'Monthly rent — kontrakan, Tebet', category: 'housing', amount: 4500000, type: 'expense' },
  // School & kids
  { id: 't33', date: '2026-11-07', desc: 'School fees — Nadia & Bimo (SPP)', category: 'school', amount: 1250000, type: 'expense' },
  { id: 't34', date: '2026-11-10', desc: 'Books & stationery', category: 'school', amount: 186000, type: 'expense' },
  { id: 't35', date: '2026-11-17', desc: 'Nadia’s piano lessons', category: 'school', amount: 300000, type: 'expense' },
  { id: 't36', date: '2026-11-21', desc: 'Bimo’s school uniform', category: 'school', amount: 145000, type: 'expense' },
  // Utilities
  { id: 't37', date: '2026-11-10', desc: 'BPJS Kesehatan — family', category: 'utilities', amount: 210000, type: 'expense' },
  { id: 't38', date: '2026-11-15', desc: 'IndiHome internet', category: 'utilities', amount: 375000, type: 'expense' },
  { id: 't39', date: '2026-11-18', desc: 'PDAM water', category: 'utilities', amount: 128000, type: 'expense' },
  { id: 't40', date: '2026-11-20', desc: 'PLN electricity', category: 'utilities', amount: 412000, type: 'expense' },
  // Health
  { id: 't41', date: '2026-11-13', desc: 'Apotek Kimia Farma', category: 'health', amount: 96000, type: 'expense' },
  { id: 't42', date: '2026-11-19', desc: 'Dentist — Bimo’s check-up', category: 'health', amount: 250000, type: 'expense' },
  { id: 't43', date: '2026-11-24', desc: 'Vitamins & supplements', category: 'health', amount: 78000, type: 'expense' },
  // Fun & treats
  { id: 't44', date: '2026-11-09', desc: 'Netflix', category: 'fun', amount: 54000, type: 'expense' },
  { id: 't45', date: '2026-11-12', desc: 'Spotify Family', category: 'fun', amount: 54000, type: 'expense' },
  { id: 't46', date: '2026-11-16', desc: 'Cinema — family movie night', category: 'fun', amount: 180000, type: 'expense' },
  { id: 't47', date: '2026-11-23', desc: 'Toy car for Bimo', category: 'fun', amount: 125000, type: 'expense' },
  { id: 't48', date: '2026-11-26', desc: 'Book for Sari — “Atomic Habits”', category: 'fun', amount: 89000, type: 'expense' },
];

export const BILLS = [
  { id: 'b1', name: 'Monthly rent — kontrakan, Tebet', amount: 4500000, dueDay: 5, paidOn: '2026-11-05' },
  { id: 'b2', name: 'School fees — Nadia & Bimo (SPP)', amount: 1250000, dueDay: 7, paidOn: '2026-11-07' },
  { id: 'b3', name: 'Netflix', amount: 54000, dueDay: 9, paidOn: '2026-11-09' },
  { id: 'b4', name: 'BPJS Kesehatan — family', amount: 210000, dueDay: 10, paidOn: '2026-11-10' },
  { id: 'b5', name: 'IndiHome internet', amount: 375000, dueDay: 15, paidOn: '2026-11-15' },
  { id: 'b6', name: 'PDAM water', amount: 128000, dueDay: 18, paidOn: '2026-11-18' },
  { id: 'b7', name: 'PLN electricity', amount: 412000, dueDay: 20, paidOn: '2026-11-20' },
  { id: 'b8', name: 'Iuran RT/RW — November', amount: 75000, dueDay: 30, paidOn: null },
  { id: 'b9', name: 'Gym — Dimas', amount: 250000, dueDay: 1, paidOn: null, nextMonth: true },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', detail: 'Six months of essentials, for the month nobody plans.', target: 30000000, saved: 18400000, monthly: 1500000 },
  { id: 'g2', name: 'Lebaran trip to Yogyakarta', detail: 'Train tickets, a week with Sari’s parents, and rendang at every stop.', target: 8000000, saved: 5200000, monthly: 800000 },
  { id: 'g3', name: 'New motorbike — down payment', detail: 'Replace Dimas’s ten-year-old Vario before it gives up.', target: 12000000, saved: 3600000, monthly: 600000 },
  { id: 'g4', name: 'Nadia’s laptop', detail: 'For school projects and her first coding class.', target: 6500000, saved: 1200000, monthly: 400000 },
];

// June–November: income and spending per month, for the trend chart.
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 18400000, spent: 13100000 },
  { month: 'Jul 2026', income: 18400000, spent: 14200000 },
  { month: 'Aug 2026', income: 18400000, spent: 12800000 },
  { month: 'Sep 2026', income: 18400000, spent: 13600000 },
  { month: 'Oct 2026', income: 19100000, spent: 13604000 },
  { month: 'Nov 2026', income: 18400000, spent: 12641750 },
];

// October spending per category, so Reports can show the change vs last month.
export const OCTOBER_BY_CATEGORY = {
  groceries: 2940000,
  dining: 884000,
  transport: 812000,
  utilities: 1098000,
  housing: 4500000,
  school: 2210000,
  health: 512000,
  fun: 648000,
};

// Debts the family carries into November. One revolving card balance, left
// over from October's spending — no new card spending in November's ledger.
// aprMonthly is the card's monthly interest rate, in percent.
export const DEBTS = [
  {
    id: 'd1',
    name: 'Kartu kredit — BCA',
    detail: 'Sisa tagihan dari belanja Oktober; November dibayar tunai dan transfer.',
    balance: 1850000,
    limit: 10000000,
    aprMonthly: 2.25,
    minPayment: 100000,
    monthlyPayment: 300000,
  },
];

// Transactions that pay a recurring bill, so the Planner can split November
// spending into "tagihan rutin" and "belanja variabel" without guessing.
export const BILL_TX_IDS = ['t32', 't33', 't37', 't38', 't39', 't40', 't44'];

// November so far: 28 of 30 days gone.
export const DAYS_ELAPSED = 28;
export const DAYS_IN_MONTH = 30;
