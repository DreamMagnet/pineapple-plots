import { useState } from 'react'
import { supabase } from './lib/supabase'
import { useLang } from './lib/lang'
import { go } from './lib/route'
import { JOB_LABEL, JOB_COLOR } from './lib/crop'
import { fmt, today, daysBetween, iso } from './lib/dates'

const P = {
  home: <path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10" />,
  map: <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  check: <path d="m5 12 5 5 9-10" />,
  rupee: <path d="M6 4h12M6 9h12M9 4c6 0 6 10 0 10H6l8 7" />,
  fert: <path d="M12 3s7 7.6 7 12a7 7 0 0 1-14 0c0-4.4 7-12 7-12z" />,
  spray: <><circle cx="12" cy="12" r="2.5" /><circle cx="12" cy="5.5" r="2.5" /><circle cx="12" cy="18.5" r="2.5" /><circle cx="5.5" cy="12" r="2.5" /><circle cx="18.5" cy="12" r="2.5" /></>,
  harvest: <><path d="M12 2l1.5 4 3-2-1 4h-7l-1-4 3 2z" /><ellipse cx="12" cy="15" rx="5.5" ry="7" /></>,
  rent: <path d="M6 4h12M6 9h12M9 4c6 0 6 10 0 10H6l8 7" />,
  lease: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
  leaseEnd: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
  pest: <><ellipse cx="12" cy="13" rx="5" ry="7" /><path d="M12 6V3M7 10 3 8M17 10l4-2M7 15H3M17 15h4" /></>,
  nav: <path d="M12 2 4 21l8-4 8 4z" />,
  phone: <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .6 3.6 1 1 0 0 1-.25 1z" />,
  rain: <path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1-1 6zM8 19l-1 2M12 19l-1 2M16 19l-1 2" />,
  sun: <><circle cx="12" cy="12" r="4.5" /><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" /></>,
  warn: <path d="M12 3 2 21h20zM12 10v5M12 18h.01" />,
  plus: <path d="M12 5v14M5 12h14" />,
  back: <path d="M15 5l-7 7 7 7" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  gps: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.5" /><path d="M12 1v4M12 19v4M1 12h4M19 12h4" /></>,
  logout: <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />,
}
export const Icon = ({ n, s = 22 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>

const TABS = [['home', 'home', 'Home', 'ഹോം'], ['map', 'map', 'Map', 'മാപ്പ്'], ['plots', 'list', 'Plots', 'തോട്ടം'], ['jobs', 'check', 'Jobs', 'ജോലി'], ['money', 'rupee', 'Money', 'കണക്ക്']]

export function Nav({ tab }) {
  const { L } = useLang()
  return (
    <nav className="nav" aria-label={L('Main', 'പ്രധാന മെനു')}>
      <div className="brand"><img src="/icon.svg" alt="" width="34" /><span>Pineapple Plots</span></div>
      {TABS.map(([k, ic, en, ml]) => (
        <a key={k} href={'#' + k} className={tab === k ? 'on' : ''} aria-current={tab === k ? 'page' : undefined}><Icon n={ic} /><span>{L(en, ml)}</span></a>
      ))}
      <div className="side-extra"><LangSwitch /><button className="btn ghost" onClick={() => supabase.auth.signOut()}><Icon n="logout" s={18} />{L('Sign out', 'ലോഗൗട്ട്')}</button></div>
    </nav>
  )
}

export function LangSwitch() {
  const { lang, setLang } = useLang()
  return (
    <div className="lang" role="group" aria-label="Language">
      <button aria-pressed={lang === 'ml'} onClick={() => setLang('ml')}>മല</button>
      <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
    </div>
  )
}

export function TopBar({ title, sub, back, right }) {
  return (
    <header className="topbar">
      {back && <a className="iconbtn" href={back} aria-label="Back"><Icon n="back" /></a>}
      <div className="tt"><h1>{title}</h1>{sub && <small>{sub}</small>}</div>
      <div className="tr">{right}<span className="phone-only"><LangSwitch /></span></div>
    </header>
  )
}

export function jobTitle(j, L) {
  const [en, ml] = JOB_LABEL[j.type]
  if (j.type === 'fert') return L(`${en} (dose ${j.dose})`, `${ml} (${j.dose}-ാം ഡോസ്)`)
  if (j.type === 'lease') return L(`Lease ends in ${j.daysBefore} days`, `പാട്ടം ${j.daysBefore} ദിവസത്തിൽ തീരും`)
  if (j.type === 'harvest' && j.year) return L(`${en} (ratoon ${j.year})`, `${ml} (റാറ്റൂൺ ${j.year})`)
  return L(en, ml)
}

export function whenText(date, L, lang) {
  const d = daysBetween(today(), date)
  if (d === 0) return L('Today', 'ഇന്ന്')
  if (d === 1) return L('Tomorrow', 'നാളെ')
  if (d < 0) return L(`${-d} days late`, `${-d} ദിവസം വൈകി`)
  if (d < 7) return L(`In ${d} days`, `${d} ദിവസത്തിൽ`)
  return fmt(date, lang, false)
}

export function JobRow({ j, reload, showPlot = true, tickable = true }) {
  const { L, lang } = useLang()
  const [busy, setBusy] = useState(false)
  const late = !j.done && j.date < today()
  const toggle = async () => {
    setBusy(true)
    if (j.done) await supabase.from('job_done').delete().match({ plot_id: j.plot.id, job_key: j.key })
    else await supabase.from('job_done').insert({ plot_id: j.plot.id, job_key: j.key, done_on: iso(today()) })
    await reload(); setBusy(false)
  }
  return (
    <div className={'job' + (j.done ? ' done' : '')}>
      <div className="ic" style={{ background: JOB_COLOR[j.type], color: j.type === 'spray' ? '#1c1500' : '#fff' }}><Icon n={j.type} /></div>
      <a className="jt" href={'#plot/' + j.plot.id}>
        <b>{jobTitle(j, L)}</b>
        <small>{showPlot ? j.plot.name + ' · ' : ''}{j.done ? L('Done ', 'ചെയ്തു ') + fmt(j.doneOn, lang, false) : <span className={late ? 'late' : ''}>{whenText(j.date, L, lang)}</span>}{j.afterLease && <span className="late"> · {L('after lease ends!', 'പാട്ടം തീർന്ന ശേഷം!')}</span>}</small>
      </a>
      {tickable && <button className={'tick' + (j.done ? ' on' : '')} disabled={busy} onClick={toggle} aria-label={j.done ? L('Mark not done', 'ചെയ്തില്ല') : L('Mark done', 'ചെയ്തു')}>{j.done && <Icon n="check" s={18} />}</button>}
    </div>
  )
}

export function Field({ label, children, wide }) {
  return <label className={'field' + (wide ? ' wide' : '')}><span>{label}</span>{children}</label>
}

export function Sheet({ title, onClose, children }) {
  return (
    <div className="sheet-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-label={title}>
        <div className="sheet-h"><h2>{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </div>
    </div>
  )
}

export function Empty({ children }) { return <div className="empty">{children}</div> }
