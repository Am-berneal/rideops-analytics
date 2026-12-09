// Teal / violet / amber palette — swapped from the original indigo/orange scheme
export const COLORS = {
  primary: '#0D9488',      // teal
  primaryDark: '#0F766E',
  accent: '#7C3AED',       // violet
  accentDark: '#6D28D9',
  warn: '#D97706',         // amber
  warnStrong: '#9A3412',
  positive: '#059669',     // emerald
  positiveStrong: '#047857',
  muted: '#8884a0',
  grid: 'var(--ro-border)',
}

export const CATEGORICAL = ['#0D9488', '#7C3AED', '#D97706', '#059669', '#DB2777', '#2563EB']

export function fmtNum(n) {
  if (n === null || n === undefined) return '—'
  return new Intl.NumberFormat('en-IN').format(n)
}

export function fmtCurrency(n) {
  if (n === null || n === undefined) return '—'
  return '₹' + new Intl.NumberFormat('en-IN').format(Math.round(n))
}

export function fmtPct(n) {
  if (n === null || n === undefined) return '—'
  return n.toFixed(1) + '%'
}
