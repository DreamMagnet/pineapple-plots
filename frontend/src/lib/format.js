export const rupees = n => (n < 0 ? '−' : '') + '₹' + Math.abs(Math.round(Number(n) || 0)).toLocaleString('en-IN')
export const num = (n, digits = 0) => Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: digits })

export function leaseLeftText(left, L) {
  if (!left || left.days == null) return L('No end date', 'തീയതി ഇല്ല')
  if (left.ended) return L('Ended', 'തീർന്നു')
  if (left.years === 0 && left.months === 0) return L(`${left.days} days`, `${left.days} ദിവസം`)
  const y = left.years ? L(`${left.years} yr `, `${left.years} വർഷം `) : ''
  return y + L(`${left.months} mo`, `${left.months} മാസം`)
}

export function timeAgo(isoTime, L) {
  if (!isoTime) return ''
  const mins = Math.round((Date.now() - new Date(isoTime)) / 60000)
  if (mins < 60) return L(`${Math.max(mins, 1)} min ago`, `${Math.max(mins, 1)} മിനിറ്റ് മുമ്പ്`)
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return L(`${hrs} h ago`, `${hrs} മണിക്കൂർ മുമ്പ്`)
  const days = Math.round(hrs / 24)
  return L(days === 1 ? 'yesterday' : `${days} days ago`, days === 1 ? 'ഇന്നലെ' : `${days} ദിവസം മുമ്പ്`)
}
