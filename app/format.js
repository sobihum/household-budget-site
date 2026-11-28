// Formatting helpers: rupiah amounts and Indonesian-flavoured dates.
// Everything is plain Intl output, so no locale data ships with the site.

const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

// "Rp 12.663.750" — the long form used for totals and table amounts.
export function money(amount) {
  return rupiah.format(Math.round(amount));
}

// "Rp 12,7 jt" — the short form used inside tight cards and chart labels.
export function moneyShort(amount) {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) return `Rp ${(amount / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  if (abs >= 1_000) return `Rp ${Math.round(amount / 1_000)} rb`;
  return money(amount);
}

// "Rp 5,7 jt left" style: short with a sign kept.
export function moneySigned(amount) {
  return (amount < 0 ? '−' : '') + moneyShort(Math.abs(amount));
}

// "12 Nov" from an ISO date such as "2026-11-12".
export function shortDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
    .format(new Date(y, m - 1, d));
}

// "November 2026" for headings.
export function monthName(year, month) {
  return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' })
    .format(new Date(year, month - 1, 1));
}

// "Nov 2027" — the month a goal is reached at the current pace.
export function monthYearFromMonthsAhead(monthsAhead) {
  const now = new Date(2026, 10, 28); // the ledger's "today": 28 Nov 2026
  const target = new Date(now.getFullYear(), now.getMonth() + monthsAhead, 1);
  return new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(target);
}

// Percent with one decimal, e.g. 31.2.
export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}
