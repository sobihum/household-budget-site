// The ledger's store: seed data in, totals out.
// The site keeps its state in localStorage under one key, so a family's edits
// survive a reload and the demo data can be reset from the footer.

import { BUDGETS, BILLS, GOALS, TRANSACTIONS } from './data.js';

const STORAGE_KEY = 'tally-thyme-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function seedState() {
  return {
    transactions: clone(TRANSACTIONS),
    budgets: clone(BUDGETS),
    bills: clone(BILLS),
    goals: clone(GOALS),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

let state = loadState();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the site still works for this visit.
  }
}

export function resetDemo() {
  state = seedState();
  save();
}

function nextId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

// --- Reads: every figure on screen comes from these. ---

export function getTransactions() {
  return [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getBudgets() {
  return state.budgets;
}

export function getBills() {
  return [...state.bills].sort((a, b) => ((a.nextMonth ? 1 : 0) - (b.nextMonth ? 1 : 0)) || (a.dueDay - b.dueDay));
}

export function getGoals() {
  return state.goals;
}

export function totalIncome() {
  return state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function totalSpent() {
  return state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory() {
  const out = {};
  for (const t of state.transactions) {
    if (t.type !== 'expense') continue;
    out[t.category] = (out[t.category] || 0) + t.amount;
  }
  return out;
}

export function budgetStatus() {
  const spent = spentByCategory();
  return state.budgets.map((b) => ({
    ...b,
    spent: spent[b.category] || 0,
    left: b.limit - (spent[b.category] || 0),
  }));
}

// Needs / wants / savings split of the month's income, in rupiah.
export function needsWantsSavings() {
  const spent = spentByCategory();
  const needs = ['groceries', 'transport', 'utilities', 'housing', 'school', 'health']
    .reduce((sum, c) => sum + (spent[c] || 0), 0);
  const wants = ['dining', 'fun'].reduce((sum, c) => sum + (spent[c] || 0), 0);
  const income = totalIncome();
  return { needs, wants, savings: income - needs - wants, income };
}

export function billsSummary() {
  const paid = state.bills.filter((b) => b.paidOn);
  return {
    paidTotal: paid.reduce((sum, b) => sum + b.amount, 0),
    total: state.bills.reduce((sum, b) => sum + b.amount, 0),
    paidCount: paid.length,
    count: state.bills.length,
  };
}

// --- Writes: every control on the site ends here. ---

export function addTransaction({ date, desc, category, amount, type }) {
  const row = {
    id: nextId('t'),
    date,
    desc: desc.trim(),
    category,
    amount: Math.max(0, Math.round(Number(amount) || 0)),
    type,
  };
  if (!row.desc || !row.amount) return null;
  state.transactions.push(row);
  save();
  return row;
}

export function updateTransaction(id, patch) {
  const row = state.transactions.find((t) => t.id === id);
  if (!row) return false;
  Object.assign(row, patch);
  save();
  return true;
}

export function deleteTransaction(id) {
  const before = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== before) save();
  return state.transactions.length !== before;
}

export function toggleBillPaid(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paidOn = bill.paidOn ? null : '2026-11-28';
  save();
  return true;
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(amount)));
  save();
  return true;
}

export function addGoal({ name, target, monthly }) {
  const goal = {
    id: nextId('g'),
    name: name.trim(),
    detail: 'A new goal for the family.',
    target: Math.max(0, Math.round(Number(target) || 0)),
    saved: 0,
    monthly: Math.max(0, Math.round(Number(monthly) || 0)),
  };
  if (!goal.name || !goal.target) return null;
  state.goals.push(goal);
  save();
  return goal;
}

// Months from now until a goal is reached at its monthly pace.
export function monthsToGoal(goal) {
  const remaining = goal.target - goal.saved;
  if (remaining <= 0) return 0;
  if (!goal.monthly) return null;
  return Math.ceil(remaining / goal.monthly);
}
