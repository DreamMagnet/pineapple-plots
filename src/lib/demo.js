// Demo mode: a small in-browser stand-in for Supabase with sample plots,
// so the app can be tried before the real database is set up. Data stays on this device only.
import { iso, today, addDays, addMonths } from './dates'

const KEY = 'pineapple-demo-v1'
const uid = () => crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)

function seed() {
  const t = today(), d = n => iso(addDays(t, n)), m = n => iso(addMonths(t, n))
  const plots = [
    { id: 'demo-1', name: 'Kalloorkad', village: 'Kalloorkad', landmark: 'Near temple', lat: 9.9476, lng: 76.6411, owner_name: 'Joseph K. V.', owner_phone: '+91 94470 00001', area_acres: 2.5, lease_start: m(-8), lease_end: m(28), rent_per_year: 60000, advance: 20000, planting_date: d(-235), plant_count: 45000, kg_per_plant: 1.3, variety: 'Mauritius', notes: 'Water from the canal on the east side.' },
    { id: uid(), name: 'Ayavana', village: 'Ayavana', landmark: 'Behind school', lat: 9.9831, lng: 76.6219, owner_name: 'Mary Thomas', owner_phone: '+91 94470 00002', area_acres: 3, lease_start: m(-32), lease_end: m(4), rent_per_year: 70000, advance: 0, planting_date: d(-960), plant_count: 52000, kg_per_plant: 1.2, variety: 'Mauritius', notes: '' },
    { id: uid(), name: 'Manjalloor', village: 'Manjalloor', landmark: '', lat: 9.9562, lng: 76.6688, owner_name: 'Ravi P.', owner_phone: '+91 94470 00003', area_acres: 2, lease_start: m(-13), lease_end: m(23), rent_per_year: 50000, advance: 10000, planting_date: d(-370), plant_count: 36000, kg_per_plant: 1.3, variety: 'Mauritius', notes: '' },
    { id: uid(), name: 'Kadalikkad', village: 'Kadalikkad', landmark: 'Main road', lat: 9.9289, lng: 76.6127, owner_name: 'Abdul Kareem', owner_phone: '+91 94470 00004', area_acres: 2.5, lease_start: m(-3), lease_end: m(33), rent_per_year: 45000, advance: 15000, planting_date: d(-80), plant_count: 44000, kg_per_plant: 1.3, variety: 'Mauritius', notes: '' },
    { id: uid(), name: 'Vazhakulam east', village: 'Vazhakulam', landmark: 'Near market', lat: 9.9405, lng: 76.6356, owner_name: 'Sreedevi N.', owner_phone: '+91 94470 00005', area_acres: 1.5, lease_start: m(-40), lease_end: m(-4), rent_per_year: 40000, advance: 0, planting_date: m(-39), plant_count: 26000, kg_per_plant: 1.2, variety: 'Mauritius', notes: 'Handed back.' },
  ]
  const [k, a, mj, kd] = plots
  const job_done = [
    ...['fert-0-1', 'pest-0', 'fert-0-2', 'fert-0-3'].map(j => ({ id: uid(), plot_id: k.id, job_key: j, done_on: d(-30) })),
    { id: uid(), plot_id: mj.id, job_key: 'spray-0', done_on: d(-135) },
    { id: uid(), plot_id: kd.id, job_key: 'fert-0-1', done_on: d(-20) },
  ]
  const prices = [40, 41, 41, 43, 42, 44, 46].map((r, i) => ({ id: uid(), priced_on: d(-3 * (6 - i)), market: 'Vazhakulam', grade: 'Green', rate_per_kg: r })).reverse()
  const sales = [
    { id: uid(), plot_id: a.id, sold_on: d(-200), kg: 21000, rate_per_kg: 38, amount: 798000, buyer: 'Vazhakulam market' },
    { id: uid(), plot_id: mj.id, sold_on: d(-150), kg: 6000, rate_per_kg: 35, amount: 210000, buyer: 'Local trader' },
  ]
  const expenses = [
    { id: uid(), plot_id: k.id, spent_on: d(-240), kind: 'rent', amount: 60000, notes: '' },
    { id: uid(), plot_id: k.id, spent_on: d(-236), kind: 'suckers', amount: 110000, notes: '45,000 suckers' },
    { id: uid(), plot_id: k.id, spent_on: d(-30), kind: 'fertilizer', amount: 18000, notes: '' },
    { id: uid(), plot_id: k.id, spent_on: d(-30), kind: 'labour', amount: 24000, notes: '8 workers, 3 days' },
    { id: uid(), plot_id: a.id, spent_on: d(-300), kind: 'rent', amount: 70000, notes: '' },
    { id: uid(), plot_id: a.id, spent_on: d(-210), kind: 'labour', amount: 52000, notes: 'Harvest' },
    { id: uid(), plot_id: mj.id, spent_on: d(-160), kind: 'chemicals', amount: 9000, notes: 'Flowering spray' },
    { id: uid(), plot_id: mj.id, spent_on: d(-60), kind: 'shade', amount: 14000, notes: 'Shade net' },
  ]
  return { plots, job_done, prices, sales, expenses }
}

const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || seed() } catch { return seed() } }
let db = load()
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { /* ignore */ } }

class Query {
  constructor(t) { this.t = t; this.op = 'select'; this.filters = []; this.sort = null; this.lim = null; this.one = false }
  select() { if (this.op === 'select') this.op = 'select'; this.ret = true; return this }
  insert(row) { this.op = 'insert'; this.row = row; return this }
  update(row) { this.op = 'update'; this.row = row; return this }
  delete() { this.op = 'delete'; return this }
  eq(k, v) { this.filters.push([k, v]); return this }
  match(o) { Object.entries(o).forEach(e => this.filters.push(e)); return this }
  order(k, o = {}) { this.sort = [k, o.ascending !== false]; return this }
  limit(n) { this.lim = n; return this }
  single() { this.one = true; return this }
  then(res, rej) { return Promise.resolve().then(() => this.run()).then(res, rej) }
  run() {
    const rows = db[this.t] || (db[this.t] = [])
    const hit = r => this.filters.every(([k, v]) => r[k] === v)
    let out
    if (this.op === 'insert') { const r = { id: uid(), ...this.row }; rows.push(r); out = [r] }
    else if (this.op === 'update') { out = rows.filter(hit); out.forEach(r => Object.assign(r, this.row)) }
    else if (this.op === 'delete') {
      db[this.t] = rows.filter(r => !hit(r))
      if (this.t === 'plots') for (const t of ['job_done', 'sales', 'expenses']) db[t] = db[t].filter(r => !this.filters.some(([k, v]) => k === 'id' && r.plot_id === v))
      out = []
    } else {
      out = rows.filter(hit)
      if (this.sort) { const [k, asc] = this.sort; out = [...out].sort((a, b) => String(a[k]).localeCompare(String(b[k])) * (asc ? 1 : -1)) }
      if (this.lim) out = out.slice(0, this.lim)
    }
    if (this.op !== 'select') persist()
    return { data: this.one ? out[0] : JSON.parse(JSON.stringify(out)), error: null }
  }
}

const session = { user: { email: 'demo@example.com' } }
let listeners = []
export const demoClient = {
  from: t => new Query(t),
  auth: {
    getSession: async () => ({ data: { session } }),
    onAuthStateChange: cb => { listeners.push(cb); return { data: { subscription: { unsubscribe: () => { listeners = listeners.filter(l => l !== cb) } } } } },
    signInWithPassword: async () => ({ error: null }),
    signOut: async () => { localStorage.removeItem(KEY); db = seed(); location.reload() },
  },
  storage: { from: () => ({ list: async () => ({ data: [] }), createSignedUrls: async () => ({ data: [] }), upload: async () => ({ error: { message: 'Photos need the real database' } }) }) },
}
