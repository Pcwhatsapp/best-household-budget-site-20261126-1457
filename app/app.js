// Hearth — app logic. Hash router (#/dashboard, #/transactions, #/budgets, #/reports),
// all state in localStorage via data.js, charts via charts.js. No network requests.

import {
  CATEGORIES, EXPENSE_CATEGORIES, HISTORY, UPCOMING_BILLS, categoryById,
  loadState, saveState, resetState, monthOf, monthLabel, money, moneyShort, newId,
} from './data.js';
import { drawDonut, drawTrend } from './charts.js';

let state = loadState();
let currentMonth = '2026-11';
let currentView = 'dashboard';
const filters = { search: '', type: 'all', category: 'all' };

const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Amounts typed into budget and goal inputs must be real money: finite, >= 0,
// and below $1,000,000 a month (a typo like 99999999 must never silently save).
function sanitizeAmount(raw, fallback) {
  const v = Number(raw);
  if (!Number.isFinite(v) || v < 0) return fallback;
  return Math.min(Math.round(v), 1000000);
}

// ---------- derived data ----------
function monthTx() {
  return state.transactions.filter((t) => monthOf(t.date) === currentMonth);
}
function totals() {
  const txs = monthTx();
  const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  return { income, spent, left: income - spent };
}
function spentByCategory() {
  const map = {};
  for (const t of monthTx()) {
    if (t.type !== 'expense') continue;
    map[t.category] = (map[t.category] || 0) + t.amount;
  }
  return map;
}
function totalBudget() {
  return Object.values(state.budgets).reduce((s, v) => s + v, 0);
}
function daysLeftInMonth() {
  const [y, m] = currentMonth.split('-').map(Number);
  const last = new Date(y, m, 0).getDate();
  const today = new Date(2026, 10, 27); // demo "today" is 27 Nov 2026
  if (y === 2026 && m === 11) return last - today.getDate();
  return last;
}

// ---------- router ----------
function route() {
  const hash = location.hash || '#/dashboard';
  const view = hash.replace('#/', '').split('/')[0] || 'dashboard';
  currentView = ['dashboard', 'transactions', 'budgets', 'reports'].includes(view) ? view : 'dashboard';
  document.querySelectorAll('[data-view]').forEach((el) => { el.hidden = el.dataset.view !== currentView; });
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === currentView));
  render();
}
window.addEventListener('hashchange', route);

function render() {
  $('monthLabel').textContent = monthLabel(currentMonth);
  if (currentView === 'dashboard') renderDashboard();
  if (currentView === 'transactions') renderTransactions();
  if (currentView === 'budgets') renderBudgets();
  if (currentView === 'reports') renderReports();
}

// ---------- dashboard ----------
function renderDashboard() {
  const { income, spent, left } = totals();
  const rate = income > 0 ? Math.round((left / income) * 100) : 0;
  const byCat = spentByCategory();
  const daysLeft = daysLeftInMonth();

  $('summaryCards').innerHTML = `
    <div class="stat good"><div class="label">Income</div><div class="value">${money(income)}</div><div class="sub">4 paydays this month</div></div>
    <div class="stat"><div class="label">Spent</div><div class="value">${money(spent)}</div><div class="sub">${daysLeft} days left in the month</div></div>
    <div class="stat ${left < 0 ? 'warn' : 'good'}"><div class="label">Left to spend</div><div class="value">${money(left)}</div><div class="sub">${left < 0 ? 'Over income — time to trim' : 'On track for the house deposit'}</div></div>
    <div class="stat"><div class="label">Savings rate</div><div class="value">${rate}%</div><div class="sub">Goal: ${money(state.savingsGoal)} / month</div></div>`;

  const slices = Object.entries(byCat)
    .map(([id, value]) => ({ label: categoryById(id).label, value, color: categoryById(id).color }))
    .sort((a, b) => b.value - a.value);
  drawDonut($('donutChart'), slices, 'Spent', money(spent));
  $('donutTotal').textContent = money(spent) + ' total';
  $('donutCenter').innerHTML = `<strong>${money(spent)}</strong><span>spent in ${monthLabel(currentMonth)}</span>`;
  $('donutLegend').innerHTML = slices.slice(0, 8).map((s) => `
    <li><span class="dot" style="background:${s.color}"></span>${esc(s.label)}<span class="amt">${money(s.value)}</span></li>`).join('');

  // Budget preview: five categories closest to (or over) their limit.
  const rows = EXPENSE_CATEGORIES.map((c) => ({
    cat: c, spent: byCat[c.id] || 0, budget: state.budgets[c.id] ?? 0,
  })).sort((a, b) => (b.spent / (b.budget || 1)) - (a.spent / (a.budget || 1))).slice(0, 5);
  $('budgetPreview').innerHTML = rows.map(budgetBar).join('');
  $('savingsNote').textContent = left >= state.savingsGoal
    ? `You are ${money(left - state.savingsGoal)} ahead of your ${money(state.savingsGoal)} savings goal.`
    : `You need ${money(state.savingsGoal - left)} more to hit your ${money(state.savingsGoal)} savings goal.`;

  $('upcomingBills').innerHTML = UPCOMING_BILLS.map((b) => `
    <li><span>${esc(b.label)}<span class="due"> · due ${b.due}</span></span><strong>${money(b.amount)}</strong></li>`).join('');

  const recent = [...monthTx()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  $('recentTx').innerHTML = recent.length ? recent.map((t) => `
    <li><span><span class="desc">${esc(t.desc)}</span><span class="cat">${categoryById(t.category).label} · ${t.date}</span></span>
    <span class="amt ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</span></li>`).join('')
    : '<li>No transactions yet this month.</li>';
}

function budgetBar({ cat, spent, budget }) {
  const pct = budget > 0 ? Math.min(100, (spent / budget) * 100) : 0;
  const cls = spent > budget ? 'over' : pct >= 80 ? 'near' : '';
  const note = spent > budget
    ? `<div class="bar-note over">${money(spent - budget)} over budget</div>`
    : `<div class="bar-note left">${money(budget - spent)} left of ${money(budget)}</div>`;
  return `<div class="bar-row">
    <div class="bar-top"><span class="cat">${esc(cat.label)}</span><span class="nums">${money(spent)} / ${money(budget)}</span></div>
    <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
    ${note}
  </div>`;
}

// ---------- transactions ----------
function renderTransactions() {
  const catSel = $('fCategory');
  if (catSel.options.length <= 1) {
    for (const c of CATEGORIES) {
      const o = document.createElement('option');
      o.value = c.id; o.textContent = c.label;
      catSel.appendChild(o);
    }
  }
  const q = filters.search.trim().toLowerCase();
  let list = [...monthTx()].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (filters.type !== 'all') list = list.filter((t) => t.type === filters.type);
  if (filters.category !== 'all') list = list.filter((t) => t.category === filters.category);
  if (q) list = list.filter((t) => (t.desc + ' ' + categoryById(t.category).label).toLowerCase().includes(q));

  $('txCount').textContent = `${list.length} transaction${list.length === 1 ? '' : 's'} in ${monthLabel(currentMonth)} — ${money(totals().income)} in, ${money(totals().spent)} out.`;
  $('txEmpty').hidden = list.length > 0;
  $('txBody').innerHTML = list.map((t) => `
    <tr>
      <td>${t.date.slice(5)}</td>
      <td>${esc(t.desc)}</td>
      <td><span class="cat-chip">${esc(categoryById(t.category).label)}</span></td>
      <td class="num ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td>
      <td class="row-actions">
        <button type="button" data-edit="${t.id}">Edit</button>
        <button type="button" class="del" data-del="${t.id}">Delete</button>
      </td>
    </tr>`).join('');
}

$('txBody').addEventListener('click', (e) => {
  const editId = e.target.dataset.edit;
  const delId = e.target.dataset.del;
  if (editId) openDialog(state.transactions.find((t) => t.id === editId));
  if (delId) {
    const t = state.transactions.find((x) => x.id === delId);
    if (t && confirm(`Delete "${t.desc}" (${money(t.amount)})?`)) {
      state.transactions = state.transactions.filter((x) => x.id !== delId);
      saveState(state);
      render();
    }
  }
});

for (const [id, key] of [['fSearch', 'search'], ['fType', 'type'], ['fCategory', 'category']]) {
  $(id).addEventListener('input', (e) => { filters[key] = e.target.value; renderTransactions(); });
}
$('fClear').addEventListener('click', () => {
  filters.search = ''; filters.type = 'all'; filters.category = 'all';
  $('fSearch').value = ''; $('fType').value = 'all'; $('fCategory').value = 'all';
  renderTransactions();
});

// ---------- budgets ----------
function renderBudgets() {
  const { income, spent, left } = totals();
  const over = EXPENSE_CATEGORIES.filter((c) => (spentByCategory()[c.id] || 0) > (state.budgets[c.id] ?? 0)).length;
  $('budgetSummary').innerHTML = `
    <div class="stat"><div class="label">Total budget</div><div class="value">${money(totalBudget())}</div><div class="sub">Across ${EXPENSE_CATEGORIES.length} categories</div></div>
    <div class="stat"><div class="label">Planned saving</div><div class="value">${money(income - totalBudget())}</div><div class="sub">Income minus budget</div></div>
    <div class="stat ${over ? 'warn' : 'good'}"><div class="label">Over budget</div><div class="value">${over}</div><div class="sub">${over ? 'categor' + (over === 1 ? 'y' : 'ies') + ' need attention' : 'Nothing over — nice work'}</div></div>
    <div class="stat"><div class="label">Spent so far</div><div class="value">${money(spent)}</div><div class="sub">${money(left)} still unspent income</div></div>`;

  $('savingsGoal').value = state.savingsGoal;
  $('goalStatus').textContent = left >= state.savingsGoal
    ? `On pace: ${money(left)} left this month covers the ${money(state.savingsGoal)} goal.`
    : `Short by ${money(state.savingsGoal - left)} — trim a category below or add income.`;

  const byCat = spentByCategory();
  $('budgetRows').innerHTML = EXPENSE_CATEGORIES.map((c) => {
    const s = byCat[c.id] || 0;
    const b = state.budgets[c.id] ?? 0;
    const pct = b > 0 ? Math.min(100, (s / b) * 100) : 0;
    const cls = s > b ? 'over' : pct >= 80 ? 'near' : '';
    return `<div class="budget-row">
      <div><div class="cat-name">${esc(c.label)}</div><div class="cat-spent">${money(s)} spent</div></div>
      <div class="bar-track"><div class="bar-fill ${cls}" style="width:${pct}%"></div></div>
      <label class="budget-edit"><span>$</span>
        <input type="number" min="0" step="5" value="${b}" data-budget="${c.id}" aria-label="Monthly budget for ${esc(c.label)}">
      </label>
    </div>`;
  }).join('');
}

$('budgetRows').addEventListener('change', (e) => {
  const id = e.target.dataset.budget;
  if (!id) return;
  const before = state.budgets[id] ?? 0;
  const v = sanitizeAmount(e.target.value, before);
  if (v !== Number(e.target.value)) e.target.value = v;
  state.budgets[id] = v;
  saveState(state);
  renderBudgets();
});

$('saveGoal').addEventListener('click', () => {
  const v = sanitizeAmount($('savingsGoal').value, state.savingsGoal);
  if (v !== Number($('savingsGoal').value)) {
    $('goalStatus').textContent = 'Enter a goal between $0 and $1,000,000.';
    $('savingsGoal').value = state.savingsGoal;
    return;
  }
  state.savingsGoal = v;
  saveState(state);
  renderBudgets();
});

// ---------- reports ----------
function renderReports() {
  const { income, spent } = totals();
  const months = [...HISTORY, { month: currentMonth, income, spent }];
  const labels = { '2026-06': 'Jun', '2026-07': 'Jul', '2026-08': 'Aug', '2026-09': 'Sep', '2026-10': 'Oct', '2026-11': 'Nov' };
  drawTrend($('trendChart'), months.map((m) => ({ ...m, label: labels[m.month] || m.month })));

  const biggest = monthTx().filter((t) => t.type === 'expense')
    .sort((a, b) => b.amount - a.amount).slice(0, 5);
  $('biggestTx').innerHTML = biggest.map((t) => `
    <li><span>${esc(t.desc)} <span class="hint">· ${t.date}</span></span><span class="amt">${money(t.amount)}</span></li>`).join('')
    || '<li>No expenses yet this month.</li>';

  const byCat = spentByCategory();
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const oct = HISTORY.find((h) => h.month === '2026-10');
  const daysLeft = daysLeftInMonth();
  const insights = [];
  if (top) {
    insights.push(`Your biggest category is <strong>${esc(categoryById(top[0]).label)}</strong> at ${money(top[1])} — ${Math.round((top[1] / Math.max(spent, 1)) * 100)}% of everything spent.`);
  }
  if (oct) {
    const diff = oct.spent - spent;
    insights.push(diff >= 0
      ? `You have spent ${money(diff)} less than October so far, with ${daysLeft} days still to go.`
      : `You have spent ${money(-diff)} more than October's ${money(oct.spent)} — watch the last ${daysLeft} days.`);
  }
  const overCats = EXPENSE_CATEGORIES.filter((c) => (byCat[c.id] || 0) > (state.budgets[c.id] ?? 0));
  insights.push(overCats.length
    ? `<strong>${overCats.map((c) => esc(c.label)).join(', ')}</strong> ${overCats.length === 1 ? 'is' : 'are'} over budget. Moving $50 from Dining Out would cover the smallest overrun.`
    : `No category is over budget. Groceries have ${money((state.budgets.groceries ?? 0) - (byCat.groceries || 0))} left for the final ${daysLeft} days.`);
  const left = income - spent;
  insights.push(left >= state.savingsGoal
    ? `At this pace you will save ${money(left)} this month — ${money(left - state.savingsGoal)} above your ${money(state.savingsGoal)} goal for the house deposit.`
    : `At this pace you will save ${money(Math.max(left, 0))} — ${money(state.savingsGoal - left)} short of the ${money(state.savingsGoal)} goal.`);
  $('insights').innerHTML = insights.map((i) => `<li>${i}</li>`).join('');
}

// ---------- add / edit dialog ----------
function openDialog(tx) {
  const dlg = $('txDialog');
  $('txDialogTitle').textContent = tx ? 'Edit transaction' : 'Add transaction';
  $('txId').value = tx ? tx.id : '';
  $('txDate').value = tx ? tx.date : currentMonth + '-27';
  $('txDesc').value = tx ? tx.desc : '';
  $('txType').value = tx ? tx.type : 'expense';
  $('txAmount').value = tx ? tx.amount : '';
  fillCategoryOptions($('txType').value, tx ? tx.category : 'groceries');
  $('txError').hidden = true;
  dlg.showModal();
}

function fillCategoryOptions(type, selected) {
  const cats = type === 'income' ? CATEGORIES.filter((c) => c.id === 'income') : EXPENSE_CATEGORIES;
  $('txCategory').innerHTML = cats.map((c) =>
    `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${esc(c.label)}</option>`).join('');
}
$('txType').addEventListener('change', (e) => fillCategoryOptions(e.target.value, e.target.value === 'income' ? 'income' : 'groceries'));

$('txForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const err = $('txError');
  const desc = $('txDesc').value.trim();
  const amount = Number($('txAmount').value);
  const date = $('txDate').value;
  if (!desc) { err.textContent = 'Give the transaction a short description.'; err.hidden = false; return; }
  if (!Number.isFinite(amount) || amount <= 0) { err.textContent = 'Enter an amount greater than $0.'; err.hidden = false; return; }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { err.textContent = 'Pick a valid date.'; err.hidden = false; return; }
  const id = $('txId').value;
  const record = { id: id || newId(state), date, desc, category: $('txCategory').value, type: $('txType').value, amount: Math.round(amount * 100) / 100 };
  if (id) {
    const i = state.transactions.findIndex((t) => t.id === id);
    if (i >= 0) state.transactions[i] = record;
  } else {
    state.transactions.push(record);
  }
  saveState(state);
  $('txDialog').close();
  currentMonth = monthOf(date);
  location.hash = '#/transactions';
  render();
});

$('txCancel').addEventListener('click', () => $('txDialog').close());
$('addTxTop').addEventListener('click', () => openDialog(null));
$('addTxList').addEventListener('click', () => openDialog(null));

// ---------- month switcher / footer ----------
$('prevMonth').addEventListener('click', () => shiftMonth(-1));
$('nextMonth').addEventListener('click', () => shiftMonth(1));
function shiftMonth(d) {
  const [y, m] = currentMonth.split('-').map(Number);
  const dt = new Date(y, m - 1 + d, 1);
  currentMonth = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
  render();
}

$('exportCsv').addEventListener('click', () => {
  const rows = [['date', 'description', 'category', 'type', 'amount']];
  for (const t of [...state.transactions].sort((a, b) => a.date.localeCompare(b.date))) {
    rows.push([t.date, '"' + t.desc.replace(/"/g, '""') + '"', categoryById(t.category).label, t.type, t.amount.toFixed(2)]);
  }
  const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'hearth-transactions.csv';
  a.click();
  URL.revokeObjectURL(a.href);
});

$('resetData').addEventListener('click', () => {
  if (confirm('Reset all data back to the Rivera family demo data? Your changes will be lost.')) {
    state = resetState();
    currentMonth = '2026-11';
    render();
  }
});

// Redraw charts when the window size changes (the trend chart sizes itself
// to its card, so a phone rotated to landscape needs a fresh draw).
window.addEventListener('resize', () => {
  if (currentView === 'dashboard') renderDashboard();
  if (currentView === 'reports') renderReports();
});

route();
