export const rupees = n => (n < 0 ? '−' : '') + '₹' + Math.abs(Math.round(Number(n) || 0)).toLocaleString('en-IN')
export const num = (n, digits = 0) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: digits })

export function leaseLeftText(left, L) {
  if (!left || left.days == null) return L('No end date', 'തീയതി ഇല്ല')
  if (left.ended) return L('Ended', 'തീർന്നു')
  if (left.years === 0 && left.months === 0) return L(`${left.days} days`, `${left.days} ദിവസം`)
  const y = left.years ? L(`${left.years} yr `, `${left.years} വർഷം `) : ''
  return y + L(`${left.months} mo`, `${left.months} മാസം`)
}
