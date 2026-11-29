// View renderers: one function per section of the site.
// Each returns HTML for the page; mountView puts it on screen, draws the
// charts and wires the controls, so every button on the site does its job.

import { CATEGORIES, DAYS_ELAPSED, DAYS_IN_MONTH, HOUSEHOLD, MONTHLY_HISTORY, OCTOBER_BY_CATEGORY } from './data.js';
import { money, moneyShort, pct, shortDate, monthYearFromMonthsAhead } from './format.js';
import {
  addGoal, addTransaction, billsSummary, budgetStatus, contributeToGoal,
  decemberPreview, debtPayoff, deleteTransaction, getBills, getDebts, getGoals,
  getTransactions, monthsToGoal, moveBudget, needsWantsSavings, netWorth,
  setDebtPayment, spentByCategory, toggleBillPaid, totalIncome, totalSpent,
  updateTransaction,
} from './store.js';
import { drawDonut, drawMonthBars } from './charts.js';

let refresh = () => {};
let txFilter = { q: '', cat: 'all', type: 'all' };
let editingId = null;
let armingDelete = null;
let plan = { income: 18400000, needs: 50, wants: 30 };

function esc(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { name: id, color: '#7a7264', kind: 'need' };
}

function categoryOptions(selected) {
  return CATEGORIES.map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${c.name}</option>`).join('');
}

// --- Shared pieces ---

function addFormHTML() {
  const editing = editingId ? getTransactions().find((t) => t.id === editingId) : null;
  return `
  <form id="tx-form" class="card">
    <h2>${editing ? 'Edit transaction' : 'Add a transaction'}</h2>
    <div class="form-row-3">
      <div class="field"><label for="f-desc">What was it?</label>
        <input id="f-desc" name="description" autocomplete="off" required maxlength="80" placeholder="e.g. Super Indo — weekly shop" value="${editing ? esc(editing.desc) : ''}"></div>
      <div class="field"><label for="f-amount">Amount (Rp)</label>
        <input id="f-amount" name="amount" autocomplete="off" type="number" min="0" step="500" required placeholder="150000" value="${editing ? editing.amount : ''}"></div>
      <div class="field"><label for="f-date">Date</label>
        <input id="f-date" name="date" type="date" required value="${editing ? editing.date : HOUSEHOLD.today}"></div>
    </div>
    <div class="form-row">
      <div class="field"><label for="f-cat">Category</label>
        <select id="f-cat" name="category">${categoryOptions(editing ? editing.category : 'groceries')}</select></div>
      <div class="field"><label for="f-type">Type</label>
        <select id="f-type" name="type">
          <option value="expense"${editing?.type === 'expense' ? ' selected' : ''}>Spending</option>
          <option value="income"${editing?.type === 'income' ? ' selected' : ''}>Income</option>
        </select></div>
    </div>
    <button type="submit">${editing ? 'Save changes' : 'Add to the ledger'}</button>
    ${editing ? '<button type="button" class="btn-ghost" id="cancel-edit">Cancel</button>' : ''}
  </form>`;
}

function bindAddForm(root) {
  const form = root.querySelector('#tx-form');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = {
      desc: form.querySelector('#f-desc').value,
      amount: form.querySelector('#f-amount').value,
      date: form.querySelector('#f-date').value,
      category: form.querySelector('#f-cat').value,
      type: form.querySelector('#f-type').value,
    };
    if (editingId) {
      updateTransaction(editingId, { ...data, amount: Number(data.amount) });
      editingId = null;
    } else {
      addTransaction(data);
    }
    refresh();
  });
  const cancel = root.querySelector('#cancel-edit');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; refresh(); });
}

function txTableHTML(rows) {
  if (!rows.length) return '<p class="empty">Nothing matches those filters yet. Try clearing the search.</p>';
  return `<div class="table-wrap"><table>
    <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
    <tbody>${rows.map((t) => {
      const cat = t.category === 'income' ? null : categoryById(t.category);
      return `<tr>
        <td>${shortDate(t.date)}</td>
        <td><span class="desc">${esc(t.desc)}</span></td>
        <td>${t.type === 'income' ? '<span class="chip">Income</span>' : `<span class="chip">${cat.name}</span>`}</td>
        <td class="num ${t.type === 'income' ? 'pos' : 'neg'}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td>
        <td class="num"><button type="button" class="btn-small btn-ghost" data-edit="${t.id}">Edit</button>
        <button type="button" class="btn-small btn-danger" data-del="${t.id}"${t.id === armingDelete ? ' data-armed="1"' : ''}>${t.id === armingDelete ? 'Sure?' : 'Delete'}</button></td>
      </tr>`;
    }).join('')}</tbody></table></div>`;
}

function bindTxTable(root) {
  root.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    if (btn.dataset.armed) {
      armingDelete = null;
      deleteTransaction(btn.dataset.del);
      refresh();
      return;
    }
    // Two-step delete: the first click arms the button, the second confirms.
    armingDelete = btn.dataset.del;
    refresh();
    setTimeout(() => { armingDelete = null; refresh(); }, 3000);
  }));
  root.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => {
    editingId = btn.dataset.edit;
    refresh();
    const form = document.getElementById('tx-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
}

// --- Dashboard ---

function dashboardView() {
  const income = totalIncome();
  const spent = totalSpent();
  const left = income - spent;
  const rate = pct(left, income);
  const byCat = spentByCategory();
  const budgets = budgetStatus();
  const bills = getBills();
  const unpaid = bills.filter((b) => !b.paidOn);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const recent = getTransactions().slice(0, 6);
  const topBudgets = [...budgets].sort((a, b) => (b.spent / b.limit) - (a.spent / a.limit)).slice(0, 4);
  // Safe to spend: what is left after the bills still due this month.
  const daysLeft = DAYS_IN_MONTH - DAYS_ELAPSED;
  const safe = left - unpaidTotal;
  const safePerDay = daysLeft > 0 ? Math.round(safe / daysLeft) : safe;
  // Pace: how far through the month vs how much of the income is spent.
  const monthGone = pct(DAYS_ELAPSED, DAYS_IN_MONTH);
  const expectedSpend = Math.round((income * DAYS_ELAPSED) / DAYS_IN_MONTH);
  const aheadOfPace = expectedSpend - spent;

  return `
  <div class="page-head">
    <p class="kicker">November 2026 · 28 days in</p>
    <h1>November, at a glance</h1>
    <p class="lede">${esc(HOUSEHOLD.note)}</p>
  </div>

  <div class="grid grid-4">
    <div class="card stat hero"><p class="label">Safe to spend</p><p class="value">${money(safe)}</p><p class="sub">${money(safePerDay)} a day · ${daysLeft} days left, after ${money(unpaidTotal)} of bills still due</p></div>
    <div class="card stat good"><p class="label">Ahead of pace</p><p class="value">${moneyShort(aheadOfPace)}</p><p class="sub">${monthGone}% of the month gone, only <b>${pct(spent, income)}%</b> of income spent</p></div>
    <div class="card stat"><p class="label">Left to spend</p><p class="value">${money(left)}</p><p class="sub">Of ${money(income)} coming in</p></div>
    <div class="card stat good"><p class="label">Savings rate</p><p class="value">${rate}%</p><p class="sub"><b>${money(left)}</b> set aside so far</p></div>
  </div>

  <div class="grid grid-main section">
    <div class="card">
      <h2>Where November went</h2>
      <div class="chart-wrap"><canvas id="donut" aria-label="Donut chart of spending by category"></canvas></div>
      <div class="legend">${CATEGORIES.map((c) => `
        <span><span><i style="background:${c.color}"></i>${c.name}</span><span class="amt">${money(byCat[c.id] || 0)}</span></span>`).join('')}
      </div>
    </div>
    <div class="stack">
      <div class="callout">
        <p><strong>On track to save ${moneyShort(5000000)}.</strong><br>
        With two days left, November is heading for about ${moneyShort(left)} kept aside — ${moneyShort(1500000)} above the family's ${moneyShort(3500000)} target.</p>
      </div>
      <div class="card">
        <h2>Budget health</h2>
        ${topBudgets.map((b) => {
          const cat = categoryById(b.category);
          const used = pct(b.spent, b.limit);
          const cls = used > 100 ? 'over' : used > 85 ? 'amber' : '';
          return `<div class="budget-row">
            <div class="budget-top"><span class="name">${cat.name}</span><span class="nums"><b>${money(b.spent)}</b> of ${money(b.limit)}</span></div>
            <div class="meter" style="margin-top:7px"><span class="${cls}" style="width:${Math.min(100, used)}%"></span></div>
            <div class="budget-meta"><span>${used}% used</span><span>${b.left >= 0 ? `${money(b.left)} left` : `${money(-b.left)} over`}</span></div>
          </div>`;
        }).join('')}
        <p style="margin:12px 0 0"><a href="#/budgets">See all eight budgets →</a></p>
      </div>
      <div class="card">
        <h2>Bill radar — next 14 days</h2>
        <ul class="clean-list">
          ${unpaid.map((b) => `<li><span>${esc(b.name)} · due ${b.nextMonth ? '1 Dec' : `${b.dueDay} Nov`}</span><span class="amount">${money(b.amount)}</span></li>`).join('')}
        </ul>
        <p style="margin:12px 0 0"><b>${money(unpaidTotal)}</b> still to pay before December. <a href="#/bills">All bills →</a></p>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="card">
      <h2>Income vs spending — Jun to Nov 2026</h2>
      <div class="chart-wrap"><canvas id="month-bars-dash" aria-label="Bar chart of income and spending per month"></canvas></div>
      <div class="split-legend" style="margin-top:10px">
        <span><i style="background:#2d5a3d"></i>Income</span>
        <span><i style="background:#bc4b1f"></i>Spending</span>
      </div>
      <p style="margin:12px 0 0"><a href="#/reports">Full reports →</a></p>
    </div>
  </div>

  <div class="section">
    <div class="section-head"><h2>Recent transactions</h2><a href="#/transactions">Full ledger →</a></div>
    <div class="card">${txTableHTML(recent)}</div>
  </div>

  <div class="section">${addFormHTML()}</div>`;
}

// --- Transactions ---

function transactionsView() {
  const all = getTransactions();
  const rows = all.filter((t) => {
    if (txFilter.type !== 'all' && t.type !== txFilter.type) return false;
    if (txFilter.cat !== 'all' && t.category !== txFilter.cat) return false;
    if (txFilter.q && !t.desc.toLowerCase().includes(txFilter.q.toLowerCase())) return false;
    return true;
  });
  const income = all.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const spent = all.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return `
  <div class="page-head">
    <p class="kicker">The ledger</p>
    <h1>Transactions</h1>
    <p class="lede">Every rupiah in and out this November — ${all.length} entries, ${money(income)} in and ${money(spent)} out. Add one, fix one, or delete one: the dashboard, budgets and reports all follow.</p>
  </div>
  <div class="toolbar">
    <div class="field"><label for="f-q">Search</label><input id="f-q" name="search" autocomplete="off" type="search" placeholder="e.g. Super Indo" value="${esc(txFilter.q)}"></div>
    <div class="field"><label for="f-cat-filter">Category</label><select id="f-cat-filter" name="category-filter">
      <option value="all">All categories</option>${categoryOptions(txFilter.cat)}</select></div>
    <div class="field"><label for="f-type-filter">Type</label><select id="f-type-filter" name="type-filter">
      <option value="all"${txFilter.type === 'all' ? ' selected' : ''}>All</option>
      <option value="expense"${txFilter.type === 'expense' ? ' selected' : ''}>Spending</option>
      <option value="income"${txFilter.type === 'income' ? ' selected' : ''}>Income</option>
    </select></div>
  </div>
  <p class="mini">Showing ${rows.length} of ${all.length} transactions.</p>
  <div class="card" style="margin-top:10px">${txTableHTML(rows)}</div>
  <div class="section">${addFormHTML()}</div>`;
}

function bindTransactions(root) {
  const q = root.querySelector('#f-q');
  const cat = root.querySelector('#f-cat-filter');
  const type = root.querySelector('#f-type-filter');
  if (q) q.addEventListener('input', () => { txFilter.q = q.value; refresh(); const el = document.getElementById('f-q'); el.focus(); el.setSelectionRange(el.value.length, el.value.length); });
  if (cat) cat.addEventListener('change', () => { txFilter.cat = cat.value; refresh(); });
  if (type) type.addEventListener('change', () => { txFilter.type = type.value; refresh(); });
}

// --- Budgets ---

function budgetsView() {
  const split = needsWantsSavings();
  const budgets = budgetStatus();
  const daysLeft = DAYS_IN_MONTH - DAYS_ELAPSED;
  const monthGone = pct(DAYS_ELAPSED, DAYS_IN_MONTH);

  return `
  <div class="page-head">
    <p class="kicker">Eight envelopes</p>
    <h1>Budgets</h1>
    <p class="lede">One envelope per kind of spending, filled on the 1st and counted down from the ledger. Two days left in November — here's where each envelope stands.</p>
  </div>
  <div class="card">
    <h2>The 50 / 30 / 20 split, as November actually ran</h2>
    <div class="split-strip">
      <span style="width:${pct(split.needs, split.income)}%;background:#2d5a3d"></span>
      <span style="width:${pct(split.wants, split.income)}%;background:#bc4b1f"></span>
      <span style="width:${pct(split.savings, split.income)}%;background:#a97b12"></span>
    </div>
    <div class="split-legend">
      <span><i style="background:#2d5a3d"></i>Needs ${pct(split.needs, split.income)}% · ${money(split.needs)}</span>
      <span><i style="background:#bc4b1f"></i>Wants ${pct(split.wants, split.income)}% · ${money(split.wants)}</span>
      <span><i style="background:#a97b12"></i>Savings ${pct(split.savings, split.income)}% · ${money(split.savings)}</span>
    </div>
    <p class="mini" style="margin:10px 0 0">Needs run above the 50% target — Jakarta rent is the reason. Wants are low because the family cooked at home most nights, and that is what lifts savings to ${pct(split.savings, split.income)}%.</p>
  </div>
  <div class="grid grid-2 section">
    ${budgets.map((b) => {
      const cat = categoryById(b.category);
      const used = pct(b.spent, b.limit);
      const cls = used > 100 ? 'over' : used > 85 ? 'amber' : '';
      const perDay = b.left > 0 ? Math.floor(b.left / daysLeft) : 0;
      // The black tick marks where the month is: day 28 of 30 (93.3%).
      const expected = Math.round((b.limit * DAYS_ELAPSED) / DAYS_IN_MONTH);
      const paceDiff = b.spent - expected;
      const paceNote = paceDiff > 0
        ? `${money(paceDiff)} above the month's pace`
        : `${money(-paceDiff)} below the month's pace`;
      const coverFrom = b.left < 0
        ? [...budgets].filter((o) => o.category !== b.category).sort((a, z) => z.left - a.left)[0]
        : null;
      return `<div class="card">
        <div class="budget-top"><span class="name" style="font-family:var(--serif);font-size:18px">${cat.name}</span><span class="chip ${used > 100 ? 'red' : used > 85 ? 'amber' : ''}">${used}% used</span></div>
        <p style="margin:8px 0 4px;font-variant-numeric:tabular-nums"><b>${money(b.spent)}</b> of ${money(b.limit)}</p>
        <div class="meter"><span class="${cls}" style="width:${Math.min(100, used)}%"></span><i class="pace-tick" style="left:${monthGone}%" title="Day ${DAYS_ELAPSED} of ${DAYS_IN_MONTH}"></i></div>
        <div class="budget-meta"><span class="left">${b.left >= 0 ? `${money(b.left)} left · ${money(perDay)} a day for the last ${daysLeft} days` : `${money(-b.left)} over budget`}</span><span>${paceNote}</span></div>
        ${coverFrom && coverFrom.left >= -b.left ? `<div style="margin-top:12px"><button type="button" class="btn-small" data-cover="${b.category}" data-from="${coverFrom.category}" data-amount="${-b.left}">Cover ${money(-b.left)} from ${categoryById(coverFrom.category).name}</button></div>` : ''}
      </div>`;
    }).join('')}
  </div>
  <p class="mini section">The black tick on each bar is today — day ${DAYS_ELAPSED} of ${DAYS_IN_MONTH} (${monthGone}% of the month). A bar past the tick is spending faster than the month. Budgets reset on the 1st of each month. “Spent” is counted straight from the transactions — add or delete one there and these bars move.</p>`;
}

function bindBudgets(root) {
  root.querySelectorAll('[data-cover]').forEach((btn) => btn.addEventListener('click', () => {
    moveBudget(btn.dataset.from, btn.dataset.cover, Number(btn.dataset.amount));
    refresh();
  }));
}

// --- Bills ---

function billsView() {
  const bills = getBills();
  const summary = billsSummary();
  const unpaid = bills.filter((b) => !b.paidOn);

  return `
  <div class="page-head">
    <p class="kicker">Nothing missed</p>
    <h1>Bills</h1>
    <p class="lede">The recurring bills, their due days and whether they're paid. ${money(summary.paidTotal)} of ${money(summary.total)} is paid for November — ${summary.paidCount} of ${summary.count} bills.</p>
  </div>
  ${unpaid.length ? `<div class="callout terra section" style="margin-top:0">
    <p><strong>${unpaid.length} bill${unpaid.length > 1 ? 's' : ''} still to pay.</strong><br>
    ${unpaid.map((b) => `${esc(b.name)} — ${money(b.amount)}, due ${b.nextMonth ? '1 Dec' : `${b.dueDay} Nov`}`).join(' · ')}.</p>
  </div>` : '<div class="callout section" style="margin-top:0"><p><strong>Everything is paid.</strong><br>November’s bills are all settled.</p></div>'}
  <div class="card section table-wrap">
    <table>
      <thead><tr><th>Bill</th><th class="hide-phone">Due</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>${bills.map((b) => `<tr>
        <td><span class="desc">${esc(b.name)}</span></td>
        <td class="hide-phone">${b.nextMonth ? '1 Dec' : `${b.dueDay} Nov`}</td>
        <td class="num">${money(b.amount)}</td>
        <td>${b.paidOn ? `<span class="chip">Paid ${shortDate(b.paidOn)}</span>` : '<span class="chip terra">Due</span>'}</td>
        <td class="num"><button type="button" class="btn-small ${b.paidOn ? 'btn-ghost' : ''}" data-bill="${b.id}">${b.paidOn ? 'Mark unpaid' : 'Mark paid'}</button></td>
      </tr>`).join('')}</tbody>
    </table>
  </div>
  <p class="mini section">Rent, school fees and utilities are paid by transfer on their due day; Netflix and the gym come off the card automatically. Marking a bill paid here only changes this ledger.</p>`;
}

function bindBills(root) {
  root.querySelectorAll('[data-bill]').forEach((btn) => btn.addEventListener('click', () => {
    toggleBillPaid(btn.dataset.bill);
    refresh();
  }));
}

// --- Goals ---

function goalsView() {
  const goals = getGoals();
  return `
  <div class="page-head">
    <p class="kicker">Saving for something</p>
    <h1>Goals</h1>
    <p class="lede">Four things the family is saving for, with the pace each one needs. Add money to a goal and its finish date moves closer; the totals here are the family's real savings.</p>
  </div>
  <div class="grid grid-2">
    ${goals.map((g) => {
      const used = pct(g.saved, g.target);
      const months = monthsToGoal(g);
      return `<div class="card">
        <div class="budget-top"><span class="name" style="font-family:var(--serif);font-size:18px">${esc(g.name)}</span><span class="chip">${used}%</span></div>
        <p class="mini" style="margin:6px 0 10px">${esc(g.detail)}</p>
        <p style="margin:0 0 4px;font-variant-numeric:tabular-nums"><b>${money(g.saved)}</b> of ${money(g.target)}</p>
        <div class="meter"><span class="terra" style="width:${Math.min(100, used)}%"></span></div>
        <div class="budget-meta"><span class="left">${money(g.monthly)} a month</span><span>${months === 0 ? 'Done — fully funded' : months ? `Done by ${monthYearFromMonthsAhead(months)}` : 'No monthly amount set'}</span></div>
        <div style="display:flex;gap:8px;margin-top:12px">
          <button type="button" class="btn-small" data-give="${g.id}" data-amount="100000">+ Rp 100 rb</button>
          <button type="button" class="btn-small" data-give="${g.id}" data-amount="500000">+ Rp 500 rb</button>
        </div>
      </div>`;
    }).join('')}
  </div>
  <div class="section">
    <form id="goal-form" class="card">
      <h2>Start a new goal</h2>
      <div class="form-row-3">
        <div class="field"><label for="g-name">Goal</label><input id="g-name" name="goal-name" autocomplete="off" required maxlength="60" placeholder="e.g. New fridge"></div>
        <div class="field"><label for="g-target">Target (Rp)</label><input id="g-target" name="goal-target" autocomplete="off" type="number" min="0" step="50000" required placeholder="5000000"></div>
        <div class="field"><label for="g-monthly">Monthly (Rp)</label><input id="g-monthly" name="goal-monthly" autocomplete="off" type="number" min="0" step="50000" required placeholder="500000"></div>
      </div>
      <button type="submit">Add goal</button>
    </form>
  </div>`;
}

function bindGoals(root) {
  root.querySelectorAll('[data-give]').forEach((btn) => btn.addEventListener('click', () => {
    contributeToGoal(btn.dataset.give, Number(btn.dataset.amount));
    refresh();
  }));
  const form = root.querySelector('#goal-form');
  if (form) form.addEventListener('submit', (event) => {
    event.preventDefault();
    addGoal({
      name: form.querySelector('#g-name').value,
      target: form.querySelector('#g-target').value,
      monthly: form.querySelector('#g-monthly').value,
    });
    refresh();
  });
}

// --- Debts & net worth ---

function debtsView() {
  const worth = netWorth();
  const debts = getDebts();
  const debt = debts[0];
  const payoff = debt ? debtPayoff(debt, debt.monthlyPayment) : null;
  const emergency = getGoals().find((g) => g.id === 'g1');
  const emergencySaved = emergency ? emergency.saved : 0;

  return `
  <div class="page-head">
    <p class="kicker">What the family owns, minus what it owes</p>
    <h1>Debts &amp; Net Worth</h1>
    <p class="lede">One card balance carried from October, and everything the family has saved against it. The slider shows what a bigger monthly payment does to the pay-off date.</p>
  </div>
  <div class="grid grid-4">
    <div class="card stat hero"><p class="label">Net worth</p><p class="value">${money(worth.net)}</p><p class="sub">Assets minus debts</p></div>
    <div class="card stat"><p class="label">Assets</p><p class="value">${money(worth.assets)}</p><p class="sub">Saved ${money(worth.saved)} + November cash ${money(worth.cash)}</p></div>
    <div class="card stat"><p class="label">Debts</p><p class="value">${money(worth.liabilities)}</p><p class="sub">One card balance</p></div>
    <div class="card stat good"><p class="label">Saved in total</p><p class="value">${money(worth.saved)}</p><p class="sub">Emergency fund + all goals</p></div>
  </div>
  <div class="grid grid-main section">
    <div class="card">
      <h2>Pay it off</h2>
      ${debt ? `
      <div class="budget-top"><span class="name" style="font-family:var(--serif);font-size:18px">${esc(debt.name)}</span><span class="chip">${pct(debt.balance, debt.limit)}% of limit</span></div>
      <p class="mini" style="margin:6px 0 10px">${esc(debt.detail)}</p>
      <p style="margin:0 0 4px;font-variant-numeric:tabular-nums"><b>${money(debt.balance)}</b> owed of a ${money(debt.limit)} limit · ${debt.aprMonthly}% interest a month</p>
      <div class="meter"><span class="terra" style="width:${Math.min(100, pct(debt.balance, debt.limit))}%"></span></div>
      <div class="slider-row">
        <div class="slider-top"><b>Monthly payment</b><span><span id="d-pay-amt">${money(debt.monthlyPayment)}</span> / month</span></div>
        <input id="d-pay" type="range" min="${debt.minPayment}" max="1000000" step="50000" value="${debt.monthlyPayment}" aria-label="Monthly card payment">
      </div>
      <div class="preset-row">
        <button type="button" class="btn-small btn-ghost" data-pay="200000">Rp 200 rb</button>
        <button type="button" class="btn-small btn-ghost" data-pay="300000">Rp 300 rb</button>
        <button type="button" class="btn-small btn-ghost" data-pay="500000">Rp 500 rb</button>
        <button type="button" class="btn-small btn-ghost" data-pay="1000000">Rp 1 jt</button>
      </div>
      <p class="big-plan" id="d-result">${payoff ? `Debt-free in ${payoff.months} months` : 'This payment never covers the interest'}</p>
      <p id="d-interest">${payoff ? `Total interest paid: <b>${money(payoff.interest)}</b> — paying ${money(500000)} a month instead would clear it in ${debtPayoff(debt, 500000).months} months for ${money(debtPayoff(debt, 500000).interest)} of interest.` : 'Raise the payment above the monthly interest to make progress.'}</p>
      ` : '<p class="empty">No debts — the family owes nothing.</p>'}
    </div>
    <div class="stack">
      <div class="card">
        <h2>Where the worth sits</h2>
        <ul class="clean-list">
          <li><span>Emergency fund</span><span class="amount">${money(emergencySaved)}</span></li>
          <li><span>Other goals saved</span><span class="amount">${money(worth.saved - emergencySaved)}</span></li>
          <li><span>November cash, unspent</span><span class="amount">${money(worth.cash)}</span></li>
          <li><span><b>Total assets</b></span><span class="amount"><b>${money(worth.assets)}</b></span></li>
          <li><span>Card balance owed</span><span class="amount" style="color:var(--red)">−${money(worth.liabilities)}</span></li>
          <li><span><b>Net worth</b></span><span class="amount"><b>${money(worth.net)}</b></span></li>
        </ul>
      </div>
      <div class="callout">
        <p><strong>Net worth rose ${money(worth.cash)} in November.</strong><br>
        Every rupiah of November's unspent income is worth kept — as long as the card is cleared before its interest eats it.</p>
      </div>
    </div>
  </div>`;
}

function bindDebts(root) {
  const debt = getDebts()[0];
  if (!debt) return;
  const slider = root.querySelector('#d-pay');
  const result = root.querySelector('#d-result');
  const interest = root.querySelector('#d-interest');
  function sync() {
    const payment = Number(slider.value);
    setDebtPayment(debt.id, payment);
    root.querySelector('#d-pay-amt').textContent = money(payment);
    const payoff = debtPayoff(debt, payment);
    if (payoff) {
      result.textContent = `Debt-free in ${payoff.months} months`;
      interest.innerHTML = `Total interest paid: <b>${money(payoff.interest)}</b> — paying ${money(500000)} a month instead would clear it in ${debtPayoff(debt, 500000).months} months for ${money(debtPayoff(debt, 500000).interest)} of interest.`;
    } else {
      result.textContent = 'This payment never covers the interest';
      interest.textContent = 'Raise the payment above the monthly interest to make progress.';
    }
  }
  slider.addEventListener('input', sync);
  root.querySelectorAll('[data-pay]').forEach((btn) => btn.addEventListener('click', () => {
    slider.value = btn.dataset.pay;
    sync();
  }));
}

// --- Reports ---

function buildInsights() {
  const split = needsWantsSavings();
  const budgets = budgetStatus();
  const byCat = spentByCategory();
  const out = [];
  const diningChange = pct(byCat.dining - OCTOBER_BY_CATEGORY.dining, OCTOBER_BY_CATEGORY.dining);
  out.push({ tone: '', text: `Dining out is ${Math.abs(diningChange)}% lower than October (${money(byCat.dining)} vs ${money(OCTOBER_BY_CATEGORY.dining)}) — cooking at home most nights is the difference.` });
  const over = budgets.filter((b) => b.left < 0);
  if (over.length) {
    out.push({ tone: 'terra', text: `${over.map((b) => `${categoryById(b.category).name} is ${money(-b.left)} over its ${money(b.limit)} budget`).join('; ')} — the only envelope${over.length > 1 ? 's' : ''} in the red.` });
  }
  out.push({ tone: '', text: `Needs take ${pct(split.needs, split.income)}% of income, above the 50% target. Rent alone is ${money(byCat.housing)} — a quarter of everything the family earns.` });
  const groceries = budgets.find((b) => b.category === 'groceries');
  out.push({ tone: '', text: `Groceries have ${money(groceries.left)} left with two days to go — the last shop of the month can stay small.` });
  out.push({ tone: 'amber', text: `November spending is ${pct(totalSpent() - 13604000, 13604000)}% below October's ${money(13604000)}, and savings are on pace for ${money(split.savings)}.` });
  return out;
}

function reportsView() {
  const byCat = spentByCategory();
  const spent = totalSpent();
  const rows = CATEGORIES.map((c) => {
    const now = byCat[c.id] || 0;
    const before = OCTOBER_BY_CATEGORY[c.id] || 0;
    const change = before ? pct(now - before, before) : 0;
    return { ...c, now, share: pct(now, spent), change };
  }).sort((a, b) => b.now - a.now);

  return `
  <div class="page-head">
    <p class="kicker">Six months of truth</p>
    <h1>Reports</h1>
    <p class="lede">Income against spending since June, November broken down by category, and what the numbers actually say. Everything here is computed from the ledger — change a transaction and these pages change too.</p>
  </div>
  <div class="card">
    <h2>Income vs spending — Jun to Nov 2026</h2>
    <div class="chart-wrap"><canvas id="month-bars" aria-label="Bar chart of income and spending per month"></canvas></div>
    <div class="split-legend" style="margin-top:10px">
      <span><i style="background:#2d5a3d"></i>Income</span>
      <span><i style="background:#bc4b1f"></i>Spending</span>
    </div>
  </div>
  <div class="grid grid-main section">
    <div class="card">
      <h2>November by category</h2>
      <table>
        <thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th><th class="num">vs Oct</th></tr></thead>
        <tbody>${rows.map((r) => `<tr>
          <td><span class="desc">${r.name}</span></td>
          <td class="num">${money(r.now)}</td>
          <td class="num">${r.share}%</td>
          <td class="num" style="color:${r.change <= 0 ? 'var(--green)' : 'var(--red)'};font-weight:600">${r.change > 0 ? '+' : ''}${r.change}%</td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="card">
      <h2>What the numbers say</h2>
      ${buildInsights().map((i) => `<div class="insight"><span class="dot ${i.tone}"></span><span>${i.text}</span></div>`).join('')}
    </div>
  </div>`;
}

// --- Planner ---

function plannerView() {
  const needsAmt = Math.round((plan.income * plan.needs) / 100);
  const wantsAmt = Math.round((plan.income * plan.wants) / 100);
  const saveAmt = plan.income - needsAmt - wantsAmt;
  const savePct = 100 - plan.needs - plan.wants;
  const split = needsWantsSavings();
  const verdict = savePct >= 20
    ? 'That is a healthy plan: a fifth or more of income kept aside every month.'
    : savePct >= 10
      ? 'That plan is tight: it works, but one surprise bill eats the savings.'
      : 'That plan leaves almost nothing aside — one surprise bill breaks it.';

  return `
  <div class="page-head">
    <p class="kicker">The 50 / 30 / 20 rule</p>
    <h1>Planner</h1>
    <p class="lede">Split a month's income between needs, wants and savings, and see the rupiah at once. The classic split is 50% needs, 30% wants, 20% savings — move the sliders and watch the plan change.</p>
  </div>
  <div class="grid grid-main">
    <div class="card">
      <h2>Your plan</h2>
      <div class="field"><label for="p-income">Monthly take-home pay (Rp)</label>
        <input id="p-income" name="income" autocomplete="off" type="number" min="0" step="100000" value="${plan.income}"></div>
      <div class="slider-row">
        <div class="slider-top"><b>Needs — rent, food, bills, school</b><span><span id="p-needs-pct">${plan.needs}%</span> · <span id="p-needs-amt">${money(needsAmt)}</span></span></div>
        <input id="p-needs" type="range" min="30" max="80" value="${plan.needs}" aria-label="Needs percent">
      </div>
      <div class="slider-row">
        <div class="slider-top"><b>Wants — eating out, fun, treats</b><span><span id="p-wants-pct">${plan.wants}%</span> · <span id="p-wants-amt">${money(wantsAmt)}</span></span></div>
        <input id="p-wants" type="range" min="5" max="50" value="${plan.wants}" aria-label="Wants percent">
      </div>
      <div class="slider-row">
        <div class="slider-top"><b>Savings — whatever is left</b><span><span id="p-save-pct">${savePct}%</span> · <span id="p-save-amt">${money(saveAmt)}</span></span></div>
        <div class="meter" style="margin-top:8px"><span style="width:${Math.max(0, savePct)}%"></span></div>
      </div>
      <div class="preset-row">
        <button type="button" class="btn-small btn-ghost" data-preset="50,30">Classic 50 / 30 / 20</button>
        <button type="button" class="btn-small btn-ghost" data-preset="60,25">Tight 60 / 25 / 15</button>
        <button type="button" class="btn-small btn-ghost" data-preset="70,20">Lean 70 / 20 / 10</button>
      </div>
    </div>
    <div class="stack">
      <div class="card">
        <h2>What it means</h2>
        <p class="big-plan">${money(saveAmt)} a month kept aside</p>
        <p>That is <b>${money(saveAmt * 12)}</b> in a year — enough to finish the emergency fund and start the motorbike deposit. ${verdict}</p>
      </div>
      <div class="card">
        <h2>Against November so far</h2>
        <ul class="clean-list">
          <li><span>Needs</span><span class="amount">${pct(split.needs, split.income)}% actual vs ${plan.needs}% planned</span></li>
          <li><span>Wants</span><span class="amount">${pct(split.wants, split.income)}% actual vs ${plan.wants}% planned</span></li>
          <li><span>Savings</span><span class="amount">${pct(split.savings, split.income)}% actual vs ${savePct}% planned</span></li>
        </ul>
        <p class="mini" style="margin:10px 0 0">The Hartonos' real split is 62 / 7 / 31 — needs heavy because of rent, wants light because they cook at home, savings strong because of both.</p>
      </div>
      <div class="card">
        <h2>December preview</h2>
        ${(() => {
          const dec = decemberPreview();
          return `<ul class="clean-list">
          <li><span>Payday — 1 Dec</span><span class="amount">${money(dec.income)}</span></li>
          <li><span>Recurring bills (${dec.billCount})</span><span class="amount">−${money(dec.recurring)}</span></li>
          <li><span>Variable spending, at November's pace</span><span class="amount">−${money(dec.variableNov)}</span></li>
          <li><span><b>Projected left at 31 Dec</b></span><span class="amount"><b>${money(dec.projectedLeft)}</b></span></li>
        </ul>
        <p class="mini" style="margin:10px 0 0">Worked out from the bills list and November's ledger — change a transaction and this preview moves too.</p>`;
        })()}
      </div>
    </div>
  </div>`;
}

function bindPlanner(root) {
  const income = root.querySelector('#p-income');
  const needs = root.querySelector('#p-needs');
  const wants = root.querySelector('#p-wants');
  function sync() {
    plan.income = Math.max(0, Number(income.value) || 0);
    plan.needs = Number(needs.value);
    plan.wants = Number(wants.value);
    const needsAmt = Math.round((plan.income * plan.needs) / 100);
    const wantsAmt = Math.round((plan.income * plan.wants) / 100);
    const saveAmt = plan.income - needsAmt - wantsAmt;
    const savePct = 100 - plan.needs - plan.wants;
    root.querySelector('#p-needs-pct').textContent = `${plan.needs}%`;
    root.querySelector('#p-needs-amt').textContent = money(needsAmt);
    root.querySelector('#p-wants-pct').textContent = `${plan.wants}%`;
    root.querySelector('#p-wants-amt').textContent = money(wantsAmt);
    root.querySelector('#p-save-pct').textContent = `${savePct}%`;
    root.querySelector('#p-save-amt').textContent = money(saveAmt);
    root.querySelector('.big-plan').textContent = `${money(saveAmt)} a month kept aside`;
  }
  income.addEventListener('input', sync);
  needs.addEventListener('input', () => { if (plan.needs + plan.wants > 95) wants.value = 95 - plan.needs; sync(); });
  wants.addEventListener('input', () => { if (plan.needs + plan.wants > 95) needs.value = 95 - plan.wants; sync(); });
  root.querySelectorAll('[data-preset]').forEach((btn) => btn.addEventListener('click', () => {
    const [n, w] = btn.dataset.preset.split(',').map(Number);
    needs.value = n;
    wants.value = w;
    sync();
  }));
}

// --- Mount ---

const VIEWS = {
  '': { render: dashboardView, bind: (root) => { bindAddForm(root); bindTxTable(root); } },
  transactions: { render: transactionsView, bind: (root) => { bindTransactions(root); bindAddForm(root); bindTxTable(root); } },
  budgets: { render: budgetsView, bind: bindBudgets },
  bills: { render: billsView, bind: bindBills },
  goals: { render: goalsView, bind: bindGoals },
  debts: { render: debtsView, bind: bindDebts },
  reports: { render: reportsView, bind: () => {} },
  planner: { render: plannerView, bind: bindPlanner },
};

export function mountView(route, root, refreshFn) {
  refresh = refreshFn;
  window.__shotReady = false;
  const view = VIEWS[route] || VIEWS[''];
  root.innerHTML = view.render();
  view.bind(root);

  // Charts draw after layout, so the canvas knows its width.
  requestAnimationFrame(() => {
    const donut = document.getElementById('donut');
    if (donut) {
      const byCat = spentByCategory();
      drawDonut(donut, CATEGORIES.map((c) => ({ label: c.name, value: byCat[c.id] || 0, color: c.color })));
    }
    const bars = document.getElementById('month-bars');
    if (bars) drawMonthBars(bars, MONTHLY_HISTORY);
    const dashBars = document.getElementById('month-bars-dash');
    if (dashBars) drawMonthBars(dashBars, MONTHLY_HISTORY);
    window.__shotReady = true;
  });

  // Active nav link.
  document.querySelectorAll('.site-nav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === route);
  });
  window.scrollTo(0, 0);
}
