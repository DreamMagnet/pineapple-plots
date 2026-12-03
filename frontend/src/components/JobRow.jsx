import { useState } from 'react'
import { jobsApi } from '../api'
import { useLang } from '../i18n/LangContext'
import { JOB } from '../i18n/labels'
import { daysBetween, fmt, parse, today } from '../lib/dates'
import Icon from './Icon'

export function jobTitle(job, L) {
  const [en, ml] = JOB[job.type]
  if (job.type === 'fert') return L(`${en} (dose ${job.dose})`, `${ml} (${job.dose}-ാം ഡോസ്)`)
  if (job.type === 'lease') return L(`Lease ends in ${job.days_before} days`, `പാട്ടം ${job.days_before} ദിവസത്തിൽ തീരും`)
  if (job.type === 'harvest' && job.year) return L(`${en} (ratoon ${job.year})`, `${ml} (റാറ്റൂൺ ${job.year})`)
  return L(en, ml)
}

function whenText(date, L, lang) {
  const d = daysBetween(today(), date)
  if (d === 0) return L('Today', 'ഇന്ന്')
  if (d === 1) return L('Tomorrow', 'നാളെ')
  if (d < 0) return L(`${-d} days late`, `${-d} ദിവസം വൈകി`)
  if (d < 7) return L(`In ${d} days`, `${d} ദിവസത്തിൽ`)
  return fmt(date, lang, false)
}

export default function JobRow({ job, onChange, showPlot = true }) {
  const { L, lang } = useLang()
  const [busy, setBusy] = useState(false)
  const date = parse(job.date)
  const late = !job.done && date < today()

  const toggle = async () => {
    setBusy(true)
    try {
      if (job.done) await jobsApi.markNotDone(job.plot_id, job.key)
      else await jobsApi.markDone(job.plot_id, job.key)
      await onChange?.()
    } finally { setBusy(false) }
  }

  return (
    <div className={'job' + (job.done ? ' done' : '')}>
      <div className="ic" style={{ background: JOB[job.type][2], color: job.type === 'spray' ? '#1c1500' : '#fff' }}><Icon n={job.type} /></div>
      <a className="jt" href={'#plot/' + job.plot_id}>
        <b>{jobTitle(job, L)}</b>
        <small>
          {showPlot && job.plot_name + ' · '}
          {job.done ? L('Done ', 'ചെയ്തു ') + fmt(job.done_on, lang, false) : <span className={late ? 'late' : ''}>{whenText(date, L, lang)}</span>}
          {job.after_lease && <span className="late"> · {L('after lease ends!', 'പാട്ടം തീർന്ന ശേഷം!')}</span>}
        </small>
      </a>
      <button className={'tick' + (job.done ? ' on' : '')} disabled={busy} onClick={toggle}
        aria-label={job.done ? L('Mark not done', 'ചെയ്തില്ല') : L('Mark done', 'ചെയ്തു')}>
        {job.done && <Icon n="check" s={18} />}
      </button>
    </div>
  )
}
