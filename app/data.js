// Hearth — data layer. Seed data is the Rivera family's real-feeling November 2026.
// Everything is stored in localStorage under one key; nothing ever leaves the browser.

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#20513d' },
  { id: 'groceries', label: 'Groceries', color: '#8aa864' },
  { id: 'utilities', label: 'Utilities', color: '#d9a441' },
  { id: 'transport', label: 'Transport', color: '#4a7fa5' },
  { id: 'dining', label: 'Dining Out', color: '#c2603a' },
  { id: 'kids', label: 'Kids & School', color: '#7d5ba6' },
  { id: 'health', label: 'Health', color: '#c94f6d' },
  { id: 'entertainment', label: 'Entertainment', color: '#e07856' },
  { id: 'clothing', label: 'Clothing', color: '#5b8c8a' },
  { id: 'home', label: 'Home', color: '#a67c52' },
  { id: 'subscriptions', label: 'Subscriptions', color: '#8a8f98' },
  { id: 'personal', label: 'Personal', color: '#b08968' },
  { id: 'insurance', label: 'Insurance', color: '#556b2f' },
  { id: 'income', label: 'Income', color: '#20513d' },
  { id: 'other', label: 'Other', color: '#9c9c9c' },
];

export const INCOME_CATEGORIES = ['income'];
export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'income');

export const DEFAULT_BUDGETS = {
  housing: 1850, groceries: 800, utilities: 260, transport: 300, dining: 160,
  kids: 200, health: 150, entertainment: 100, clothing: 90, home: 80,
  subscriptions: 45, personal: 80, insurance: 135, other: 50,
};

// Monthly history for the trend chart (Jun–Oct 2026, closed months).
export const HISTORY = [
  { month: '2026-06', income: 6180, spent: 4920 },
  { month: '2026-07', income: 6310, spent: 5140 },
  { month: '2026-08', income: 6050, spent: 4760 },
  { month: '2026-09', income: 6420, spent: 5380 },
  { month: '2026-10', income: 6200, spent: 4980 },
];

export const UPCOMING_BILLS = [
  { due: 'Dec 1', label: 'Rent — Maple Court Apartments', amount: 1850 },
  { due: 'Dec 5', label: 'Car insurance — State Farm', amount: 132 },
  { due: 'Dec 6', label: 'Netflix', amount: 15.49 },
  { due: 'Dec 7', label: 'Piano lessons — Sofia', amount: 65 },
  { due: 'Dec 15', label: 'Internet — Spectrum', amount: 79.99 },
];

const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Rent — Maple Court Apartments', category: 'housing', type: 'expense', amount: 1850.00 },
  { id: 't02', date: '2026-11-01', desc: 'Salary — Maya (St. Mary Hospital)', category: 'income', type: 'income', amount: 3850.00 },
  { id: 't03', date: '2026-11-02', desc: 'Whole Foods — weekly groceries', category: 'groceries', type: 'expense', amount: 142.38 },
  { id: 't04', date: '2026-11-03', desc: 'City Power & Light', category: 'utilities', type: 'expense', amount: 118.42 },
  { id: 't05', date: '2026-11-03', desc: 'Metro transit pass — Daniel', category: 'transport', type: 'expense', amount: 96.00 },
  { id: 't06', date: '2026-11-04', desc: 'Shell — gas', category: 'transport', type: 'expense', amount: 41.20 },
  { id: 't07', date: '2026-11-05', desc: 'Trader Joe’s — weekly groceries', category: 'groceries', type: 'expense', amount: 96.55 },
  { id: 't08', date: '2026-11-05', desc: 'Car insurance — State Farm', category: 'insurance', type: 'expense', amount: 132.00 },
  { id: 't09', date: '2026-11-06', desc: 'Netflix', category: 'subscriptions', type: 'expense', amount: 15.49 },
  { id: 't10', date: '2026-11-07', desc: 'Piano lessons — Sofia', category: 'kids', type: 'expense', amount: 65.00 },
  { id: 't11', date: '2026-11-08', desc: 'Costco — bulk groceries', category: 'groceries', type: 'expense', amount: 186.20 },
  { id: 't12', date: '2026-11-08', desc: 'Freelance web work — Daniel', category: 'income', type: 'income', amount: 1450.00 },
  { id: 't13', date: '2026-11-09', desc: 'Water bill', category: 'utilities', type: 'expense', amount: 54.30 },
  { id: 't14', date: '2026-11-10', desc: 'Chipotle — family dinner', category: 'dining', type: 'expense', amount: 38.75 },
  { id: 't15', date: '2026-11-11', desc: 'CVS pharmacy', category: 'health', type: 'expense', amount: 24.60 },
  { id: 't16', date: '2026-11-12', desc: 'Shell — gas', category: 'transport', type: 'expense', amount: 38.90 },
  { id: 't17', date: '2026-11-13', desc: 'Amazon — kids’ shoes', category: 'clothing', type: 'expense', amount: 52.99 },
  { id: 't18', date: '2026-11-14', desc: 'Whole Foods — weekly groceries', category: 'groceries', type: 'expense', amount: 128.44 },
  { id: 't19', date: '2026-11-15', desc: 'Internet — Spectrum', category: 'utilities', type: 'expense', amount: 79.99 },
  { id: 't20', date: '2026-11-15', desc: 'Retail shifts — Daniel', category: 'income', type: 'income', amount: 940.00 },
  { id: 't21', date: '2026-11-16', desc: 'Movie night — AMC', category: 'entertainment', type: 'expense', amount: 42.00 },
  { id: 't22', date: '2026-11-17', desc: 'School lunch balance — Sofia & Leo', category: 'kids', type: 'expense', amount: 45.00 },
  { id: 't23', date: '2026-11-18', desc: 'Costco — gas', category: 'transport', type: 'expense', amount: 36.75 },
  { id: 't24', date: '2026-11-19', desc: 'Spotify family plan', category: 'subscriptions', type: 'expense', amount: 16.99 },
  { id: 't25', date: '2026-11-19', desc: 'Gym membership — Maya', category: 'personal', type: 'expense', amount: 29.00 },
  { id: 't26', date: '2026-11-20', desc: 'Takeout Thai — Friday dinner', category: 'dining', type: 'expense', amount: 31.50 },
  { id: 't27', date: '2026-11-20', desc: 'Bank interest', category: 'income', type: 'income', amount: 12.00 },
  { id: 't28', date: '2026-11-21', desc: 'Trader Joe’s — weekly groceries', category: 'groceries', type: 'expense', amount: 88.30 },
  { id: 't29', date: '2026-11-22', desc: 'Dentist copay — Leo', category: 'health', type: 'expense', amount: 40.00 },
  { id: 't30', date: '2026-11-23', desc: 'Target — home supplies', category: 'home', type: 'expense', amount: 47.85 },
  { id: 't31', date: '2026-11-24', desc: 'Uber — airport run', category: 'transport', type: 'expense', amount: 18.40 },
  { id: 't32', date: '2026-11-24', desc: 'Haircut — Daniel', category: 'personal', type: 'expense', amount: 28.00 },
  { id: 't33', date: '2026-11-25', desc: 'Whole Foods — Thanksgiving groceries', category: 'groceries', type: 'expense', amount: 154.62 },
  { id: 't34', date: '2026-11-26', desc: 'iCloud storage', category: 'subscriptions', type: 'expense', amount: 2.99 },
  { id: 't35', date: '2026-11-26', desc: 'Birthday gift — Leo’s friend', category: 'kids', type: 'expense', amount: 22.00 },
  { id: 't36', date: '2026-11-27', desc: 'Pizza night', category: 'dining', type: 'expense', amount: 27.80 },
];

const KEY = 'hearth-budget-v1';

function seed() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...DEFAULT_BUDGETS },
    savingsGoal: 1950,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object') return seed();
    return parsed;
  } catch {
    return seed();
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  const fresh = seed();
  saveState(fresh);
  return fresh;
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function monthOf(dateStr) {
  return dateStr.slice(0, 7); // '2026-11'
}

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function money(n) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function moneyShort(n) {
  if (n >= 1000) return '$' + (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return money(n);
}

export function newId(state) {
  return 't' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
}
