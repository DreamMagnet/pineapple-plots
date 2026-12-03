// All dates are plain local dates stored as 'YYYY-MM-DD'.
export const parse = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) }
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()) }
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const addMonths = (d, n) => new Date(d.getFullYear(), d.getMonth() + n, d.getDate())
export const daysBetween = (a, b) => Math.round((b - a) / 86400000)

const MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MON_ML = ['ജനു', 'ഫെബ്രു', 'മാർ', 'ഏപ്രി', 'മേയ്', 'ജൂൺ', 'ജൂലൈ', 'ഓഗ', 'സെപ്', 'ഒക്ടോ', 'നവം', 'ഡിസം']
export const fmt = (d, lang, withYear = true) => {
  if (!d) return '—'
  if (typeof d === 'string') d = parse(d)
  const m = (lang === 'ml' ? MON_ML : MON_EN)[d.getMonth()]
  return `${d.getDate()} ${m}${withYear ? ' ' + d.getFullYear() : ''}`
}
export const monthName = (i, lang) => (lang === 'ml' ? MON_ML : MON_EN)[i]

export const rupees = n => (n < 0 ? '−' : '') + '₹' + Math.abs(Math.round(n || 0)).toLocaleString('en-IN')
