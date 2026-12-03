import { useState } from 'react'
import { useLang } from '../lib/lang'
import { TopBar, JobRow, Empty } from '../ui'
import { today, addDays, daysBetween } from '../lib/dates'

export default function Jobs({ data, jobs, reload }) {
  const { L } = useLang()
  const [range, setRange] = useState(14)
  const t = today()
  const live = jobs.filter(j => {
    const d = daysBetween(t, j.date)
    return j.done ? d >= -7 && d <= range && j.doneOn >= addDays(t, -7) : d <= range && d >= -60
  })
  const late = live.filter(j => !j.done && j.date < t)
  const soon = live.filter(j => !j.done && j.date >= t)
  const done = live.filter(j => j.done)
  return (
    <>
      <TopBar title={L('Jobs', 'ജോലികൾ')} />
      <div className="pad narrow">
        <div className="seg" role="group">
          {[[7, 'This week', 'ഈ ആഴ്ച'], [14, '2 weeks', '2 ആഴ്ച'], [31, 'Month', 'ഒരു മാസം'], [92, '3 months', '3 മാസം']].map(([n, en, ml]) =>
            <button key={n} aria-pressed={range === n} onClick={() => setRange(n)}>{L(en, ml)}</button>)}
        </div>
        {!data.plots.length && <Empty>{L('Add a plot with a planting date to see jobs.', 'ജോലികൾ കാണാൻ നടീൽ തീയതിയോടെ തോട്ടം ചേർക്കുക.')}</Empty>}
        {late.length > 0 && <><h2 className="sec late">{L('Late', 'വൈകിയവ')} ({late.length})</h2>{late.map(j => <JobRow key={j.plot.id + j.key} j={j} reload={reload} />)}</>}
        <h2 className="sec">{L('Coming up', 'വരാനുള്ളവ')} ({soon.length})</h2>
        {soon.length ? soon.map(j => <JobRow key={j.plot.id + j.key} j={j} reload={reload} />) : <p className="muted">{L('Nothing due in this period.', 'ഈ കാലയളവിൽ ജോലികൾ ഇല്ല.')}</p>}
        {done.length > 0 && <><h2 className="sec">{L('Done recently', 'അടുത്തിടെ ചെയ്തവ')}</h2>{done.map(j => <JobRow key={j.plot.id + j.key} j={j} reload={reload} />)}</>}
        <p className="muted small">{L('Dates follow Kerala Agricultural University advice for Mauritius pineapple. Ticking the flowering spray as done moves the harvest date to 132 days after that day.', 'തീയതികൾ കേരള കാർഷിക സർവകലാശാലയുടെ ശുപാർശ പ്രകാരം. ഹോർമോൺ സ്പ്രേ ചെയ്തതായി അടയാളപ്പെടുത്തിയാൽ വിളവെടുപ്പ് തീയതി 132 ദിവസം കഴിഞ്ഞായി മാറും.')}</p>
      </div>
    </>
  )
}
