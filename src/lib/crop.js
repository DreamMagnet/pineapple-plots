import { parse, addDays, addMonths, today, daysBetween } from './dates'

// Kerala Agricultural University guidance for Mauritius pineapple:
// fertilizer every 2 months from month 2 (6 doses), mealy bug check ~day 100,
// flowering spray at 7-8 months (39-42 leaves), harvest ~130-135 days after spray,
// two ratoon crops in years 2 and 3.
export const SPRAY_DAYS = 228
export const HARVEST_AFTER_SPRAY = 132
export const YEAR_FACTOR = [1, 0.8, 0.6] // rough yield fall in ratoon years

export const JOB_LABEL = {
  fert: ['Fertilizer', 'വളം ഇടണം'],
  pest: ['Check for mealy bug', 'മീലിമൂട്ട പരിശോധന'],
  spray: ['Flowering spray', 'ഹോർമോൺ സ്പ്രേ'],
  harvest: ['Harvest', 'വിളവെടുപ്പ്'],
  rent: ['Pay rent', 'പാട്ടം കൊടുക്കണം'],
  lease: ['Lease ending soon', 'പാട്ടം തീരാറായി'],
  leaseEnd: ['Lease ends, hand land back', 'പാട്ടം തീരുന്നു, സ്ഥലം തിരികെ നൽകുക'],
}
export const JOB_COLOR = { fert: '#2f7d4f', pest: '#6b7d2f', spray: '#f2b705', harvest: '#e07a1f', rent: '#c2410c', lease: '#c2410c', leaseEnd: '#c2410c' }

export function plotJobs(plot, done = {}) {
  const jobs = []
  const end = parse(plot.lease_end)
  const add = (key, type, date, extra = {}) => {
    if (!date) return
    if (end && date > end && type !== 'leaseEnd' && type !== 'harvest') return
    jobs.push({ key, type, date, plot, done: Boolean(done[key]), doneOn: done[key] ? parse(done[key]) : null, ...extra })
  }
  const p = parse(plot.planting_date)
  if (p) {
    let prevSpray = null
    for (let y = 0; y < 3; y++) {
      if (y === 0) {
        for (let i = 1; i <= 6; i++) add(`fert-0-${i}`, 'fert', addMonths(p, 2 * i), { dose: i })
        add('pest-0', 'pest', addDays(p, 100))
      }
      const plannedSpray = y === 0 ? addDays(p, SPRAY_DAYS) : prevSpray ? addDays(prevSpray, 365) : addMonths(addDays(p, SPRAY_DAYS), 12 * y)
      const sprayKey = `spray-${y}`
      const sprayDone = done[sprayKey] ? parse(done[sprayKey]) : null
      const sprayDate = sprayDone || plannedSpray
      if (y > 0) {
        // ratoon year: feed and check pests in the months before the spray
        for (let i = 1; i <= 3; i++) add(`fert-${y}-${i}`, 'fert', addMonths(sprayDate, -8 + 2 * i), { dose: i, year: y })
        add(`pest-${y}`, 'pest', addMonths(sprayDate, -4), { year: y })
      }
      add(sprayKey, 'spray', plannedSpray, { year: y })
      if (end && sprayDate > end) break
      const hDate = addDays(sprayDate, HARVEST_AFTER_SPRAY)
      add(`harvest-${y}`, 'harvest', hDate, { year: y, afterLease: Boolean(end && hDate > end) })
      if (y === 0) for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].type === 'fert' && jobs[i].date > hDate) jobs.splice(i, 1)
      prevSpray = sprayDate
    }
  }
  const start = parse(plot.lease_start)
  if (start && end) {
    for (let i = 0, d = start; d < end; i++, d = addMonths(start, 12 * (i))) add(`rent-${i}`, 'rent', d, { year: i })
  }
  if (end) {
    for (const n of [180, 90, 30]) add(`lease-${n}`, 'lease', addDays(end, -n), { daysBefore: n })
    add('lease-end', 'leaseEnd', end)
  }
  return jobs.sort((a, b) => a.date - b.date)
}

export function doneMapFor(plotId, jobDone) {
  const m = {}
  for (const j of jobDone) if (j.plot_id === plotId) m[j.job_key] = j.done_on
  return m
}

export function leaseStatus(plot) {
  const end = parse(plot.lease_end)
  if (!end) return 'running'
  const left = daysBetween(today(), end)
  if (left < 0) return 'ended'
  if (left < 183) return 'ending'
  return 'running'
}
export const STATUS_COLOR = { running: '#2f7d4f', ending: '#f2b705', ended: '#c2410c' }

export function leaseLeft(plot, L) {
  const end = parse(plot.lease_end)
  if (!end) return L('No end date', 'തീയതി ഇല്ല')
  const t = today()
  if (end < t) return L('Ended', 'തീർന്നു')
  let months = (end.getFullYear() - t.getFullYear()) * 12 + end.getMonth() - t.getMonth()
  if (end.getDate() < t.getDate()) months--
  const y = Math.floor(months / 12), m = months % 12
  if (months < 1) return L(`${daysBetween(t, end)} days`, `${daysBetween(t, end)} ദിവസം`)
  return L(`${y ? y + ' yr ' : ''}${m} mo`, `${y ? y + ' വർഷം ' : ''}${m} മാസം`)
}

export function leaseProgress(plot) {
  const s = parse(plot.lease_start), e = parse(plot.lease_end)
  if (!s || !e) return 0
  return Math.min(100, Math.max(0, (daysBetween(s, today()) / daysBetween(s, e)) * 100))
}

// Where the crop is now: none, growing, spray, fruit, harvest, finished
export function cropStage(jobs) {
  const t = today()
  const harvests = jobs.filter(j => j.type === 'harvest' && !j.done)
  if (!jobs.some(j => j.type === 'harvest')) return 'none'
  if (!harvests.length) return 'finished'
  const h = harvests[0]
  const s = jobs.find(j => j.key === `spray-${h.year}`)
  if (s && !s.done) return daysBetween(t, s.date) <= 14 ? 'spray' : 'growing'
  return daysBetween(t, h.date) > 21 ? 'fruit' : 'harvest'
}
export const STAGE = {
  growing: ['Growing', 'വളരുന്നു', '#7fbf8f'],
  spray: ['Spray due', 'സ്പ്രേ സമയം', '#f2b705'],
  fruit: ['Fruit forming', 'കായ് വളരുന്നു', '#e07a1f'],
  harvest: ['Harvesting', 'വിളവെടുപ്പ്', '#2f7d4f'],
  finished: ['Crop finished', 'വിള തീർന്നു', '#9aa5a0'],
  none: ['No planting date', 'നടീൽ തീയതി ഇല്ല', '#cfd8d2'],
}

export function expectedKg(job) {
  const p = job.plot
  return (p.plant_count || 0) * (Number(p.kg_per_plant) || 1.3) * (YEAR_FACTOR[job.year || 0] ?? 0.6)
}

export const TIPS = [
  ['Do the flowering spray only in dry weather. If it rains within 36 hours, spray again.', 'ഹോർമോൺ സ്പ്രേ ഉണങ്ങിയ കാലാവസ്ഥയിൽ മാത്രം. 36 മണിക്കൂറിനകം മഴ പെയ്താൽ വീണ്ടും ചെയ്യുക.'],
  ['Skip fertilizer during heavy rain; give it when the rain eases.', 'കനത്ത മഴയത്ത് വളം ഇടരുത്; മഴ കുറയുമ്പോൾ ഇടുക.'],
  ['In hot dry weeks, cover fruit with straw or dry leaves to stop sunburn.', 'ചൂടുള്ള ആഴ്ചകളിൽ കായ്കൾ വൈക്കോലോ ഉണങ്ങിയ ഇലയോ കൊണ്ട് മൂടുക.'],
  ['Control ants; they spread mealy bugs that cause wilt.', 'ഉറുമ്പിനെ നിയന്ത്രിക്കുക; അവ മീലിമൂട്ടയെ പരത്തും.'],
  ['For ratoon crops, keep only 1 or 2 suckers per plant.', 'റാറ്റൂൺ വിളയ്ക്ക് ഒരു ചെടിയിൽ 1-2 കന്നുകൾ മാത്രം നിർത്തുക.'],
  ['Use healthy suckers of 400 to 500 g, dried in shade for 8 to 10 days before planting.', '400-500 ഗ്രാം ആരോഗ്യമുള്ള കന്നുകൾ, 8-10 ദിവസം തണലിൽ ഉണക്കി നടുക.'],
  ['Keep drains clear in the monsoon; standing water causes heart rot.', 'മഴക്കാലത്ത് ചാലുകൾ വൃത്തിയാക്കുക; വെള്ളം കെട്ടിയാൽ കൂമ്പുചീയൽ വരും.'],
]
