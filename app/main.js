// Boot and hash router for Tally & Thyme.
//
//   #/                Dashboard
//   #/transactions    The ledger
//   #/budgets         Eight envelopes
//   #/bills           Recurring bills
//   #/goals           Savings goals
//   #/reports         Six months of truth
//   #/planner         The 50 / 30 / 20 rule
//
// window.__shotReady is false while a view renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { mountView } from './views.js';
import { resetDemo } from './store.js';

const app = document.getElementById('app');

function currentRoute() {
  const match = location.hash.match(/^#\/([a-z]*)/);
  return match ? match[1] : '';
}

function render() {
  mountView(currentRoute(), app, render);
}

window.addEventListener('hashchange', render);

document.getElementById('reset-demo').addEventListener('click', () => {
  resetDemo();
  render();
});

render();
