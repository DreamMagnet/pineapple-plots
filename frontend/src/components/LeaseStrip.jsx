import { useLang } from '../i18n/LangContext'
import { JOB } from '../i18n/labels'
import { addMonths, fmt, parse, today } from '../lib/dates'

const PLANTED = '#2f7d4f'

// The whole lease as one strip of months, with planting, spray, harvest and lease end marked.
export default function LeaseStrip({ plot }) {
  const { L, lang } = useLang()
  const start = parse(plot.lease_start) || parse(plot.planting_date)
  const end = parse(plot.lease_end)
  if (!start || !end) return null
  const n = Math.min(72, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1)
  const t = today()
  const planted = parse(plot.planting_date)
  const same = (a, b) => a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
  const cells = Array.from({ length: n }, (_, i) => {
    const m = addMonths(new Date(start.getFullYear(), start.getMonth(), 1), i)
    const types = plot.jobs.filter(j => same(parse(j.date), m)).map(j => j.type)
    const color = types.includes('harvest') ? JOB.harvest[2] : types.includes('spray') ? JOB.spray[2]
      : types.includes('leaseEnd') ? JOB.leaseEnd[2] : same(planted, m) ? PLANTED : null
    return { m, color, now: same(t, m), fert: types.includes('fert') }
  })
  return (
    <div className="strip">
      <h2 className="sec">{L('Lease and crop timeline', 'പാട്ടവും വിളയും')}</h2>
      <div className="cells" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {cells.map((c, i) => (
          <div key={i} className={'cell' + (c.now ? ' now' : '') + (c.fert ? ' f' : '')}
            style={c.color ? { background: c.color } : undefined} title={fmt(c.m, lang)} />
        ))}
      </div>
      <div className="lg">
        <span><i style={{ background: PLANTED }} />{L('Planted', 'നടീൽ')}</span>
        <span><i style={{ background: JOB.spray[2] }} />{L('Spray', 'സ്പ്രേ')}</span>
        <span><i style={{ background: JOB.harvest[2] }} />{L('Harvest', 'വിളവെടുപ്പ്')}</span>
        <span><i style={{ background: JOB.leaseEnd[2] }} />{L('Lease end', 'പാട്ടം തീരും')}</span>
        <span><i className="dot" />{L('Fertilizer', 'വളം')}</span>
      </div>
    </div>
  )
}
