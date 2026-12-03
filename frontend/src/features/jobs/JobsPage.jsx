import { useState } from 'react'
import { jobsApi } from '../../api'
import JobRow from '../../components/JobRow'
import TopBar from '../../components/TopBar'
import { ErrorBox, Loading } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../i18n/LangContext'
import { addDays, parse, today } from '../../lib/dates'

const RANGES = [[7, 'This week', 'ഈ ആഴ്ച'], [14, '2 weeks', '2 ആഴ്ച'], [31, 'Month', 'ഒരു മാസം'], [92, '3 months', '3 മാസം']]

export default function JobsPage() {
  const { L } = useLang()
  const [ahead, setAhead] = useState(14)
  const { data: jobs, error, reload } = useApi(() => jobsApi.list(ahead), [ahead])
  const t = today()
  const list = jobs || []
  const late = list.filter(j => !j.done && parse(j.date) < t)
  const soon = list.filter(j => !j.done && parse(j.date) >= t)
  const done = list.filter(j => j.done && parse(j.done_on) >= addDays(t, -7))
  const rows = items => items.map(j => <JobRow key={j.plot_id + j.key} job={j} onChange={reload} />)

  return (
    <>
      <TopBar title={L('Jobs', 'ജോലികൾ')} />
      <div className="pad narrow">
        <div className="seg" role="group">
          {RANGES.map(([n, en, ml]) => <button key={n} aria-pressed={ahead === n} onClick={() => setAhead(n)}>{L(en, ml)}</button>)}
        </div>
        <ErrorBox error={error} retry={reload} />
        {!jobs && !error && <Loading />}
        {late.length > 0 && <><h2 className="sec late">{L('Late', 'വൈകിയവ')} ({late.length})</h2>{rows(late)}</>}
        {jobs && <h2 className="sec">{L('Coming up', 'വരാനുള്ളവ')} ({soon.length})</h2>}
        {jobs && (soon.length ? rows(soon) : <p className="muted">{L('Nothing due in this period.', 'ഈ കാലയളവിൽ ജോലികൾ ഇല്ല.')}</p>)}
        {done.length > 0 && <><h2 className="sec">{L('Done recently', 'അടുത്തിടെ ചെയ്തവ')}</h2>{rows(done)}</>}
        <p className="muted small">{L('Dates follow Kerala Agricultural University advice for Mauritius pineapple. Ticking the flowering spray as done moves the harvest date to 132 days after that day.', 'തീയതികൾ കേരള കാർഷിക സർവകലാശാലയുടെ ശുപാർശ പ്രകാരം. ഹോർമോൺ സ്പ്രേ ചെയ്തതായി അടയാളപ്പെടുത്തിയാൽ വിളവെടുപ്പ് തീയതി 132 ദിവസം കഴിഞ്ഞായി മാറും.')}</p>
      </div>
    </>
  )
}
