import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase, configured, demo } from './lib/supabase'
import { LangCtx, makeL } from './lib/lang'
import { useRoute } from './lib/route'
import { plotJobs, doneMapFor } from './lib/crop'
import { Nav, Icon } from './ui'
import Login from './screens/Login'
import Home from './screens/Home'
import MapScreen from './screens/MapScreen'
import Plots from './screens/Plots'
import PlotPage from './screens/PlotPage'
import PlotForm from './screens/PlotForm'
import Jobs from './screens/Jobs'
import Money from './screens/Money'

const EMPTY = { plots: [], job_done: [], sales: [], expenses: [], prices: [] }

export default function App() {
  const [lang, setLangState] = useState(() => { try { return localStorage.getItem('lang') || 'ml' } catch { return 'ml' } })
  const setLang = l => { setLangState(l); try { localStorage.setItem('lang', l) } catch { /* ignore */ } document.documentElement.lang = l }
  const L = useMemo(() => makeL(lang), [lang])
  const [session, setSession] = useState(undefined)
  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const route = useRoute()

  useEffect(() => {
    if (!configured) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  const reload = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const q = t => supabase.from(t).select('*')
      const [plots, job_done, sales, expenses, prices] = await Promise.all([
        q('plots').order('name'), q('job_done'), q('sales').order('sold_on', { ascending: false }),
        q('expenses').order('spent_on', { ascending: false }), q('prices').order('priced_on', { ascending: false }).limit(60),
      ])
      const bad = [plots, job_done, sales, expenses, prices].find(r => r.error)
      if (bad) throw bad.error
      setData({ plots: plots.data, job_done: job_done.data, sales: sales.data, expenses: expenses.data, prices: prices.data })
    } catch (e) { setError(e.message || String(e)) }
    setLoading(false)
  }, [])

  useEffect(() => { if (session) reload() }, [session, reload])

  const jobs = useMemo(() => data.plots.flatMap(p => plotJobs(p, doneMapFor(p.id, data.job_done))).sort((a, b) => a.date - b.date), [data])

  const ctx = { lang, L, setLang }
  if (!configured) return <LangCtx.Provider value={ctx}><Setup /></LangCtx.Provider>
  if (session === undefined) return <div className="splash"><img src="/icon.svg" alt="" width="72" /></div>
  if (!session) return <LangCtx.Provider value={ctx}><Login /></LangCtx.Provider>

  const [screen, id] = route
  const props = { data, jobs, reload }
  let body
  if (screen === 'map') body = <MapScreen {...props} />
  else if (screen === 'plots') body = <Plots {...props} />
  else if (screen === 'plot') body = <PlotPage {...props} id={id} />
  else if (screen === 'edit') body = <PlotForm {...props} id={id} />
  else if (screen === 'new') body = <PlotForm {...props} />
  else if (screen === 'jobs') body = <Jobs {...props} />
  else if (screen === 'money') body = <Money {...props} />
  else body = <Home {...props} />
  const tab = { plot: 'plots', edit: 'plots', new: 'plots' }[screen] || screen

  return (
    <LangCtx.Provider value={ctx}>
      <div className="shell">
        <Nav tab={tab} />
        <main className="main">
          {demo && <div className="demo">{L('Demo with sample plots. Changes stay on this device only.', 'സാമ്പിൾ ഡാറ്റ ഉള്ള ഡെമോ. മാറ്റങ്ങൾ ഈ ഫോണിൽ മാത്രം.')}</div>}
          {error && <div className="err"><Icon n="warn" /> {L('Could not load data: ', 'ഡാറ്റ ലോഡ് ആയില്ല: ')}{error} <button className="link" onClick={reload}>{L('Try again', 'വീണ്ടും')}</button></div>}
          {loading && !data.plots.length ? <p className="muted pad">{L('Loading…', 'ലോഡ് ചെയ്യുന്നു…')}</p> : body}
        </main>
      </div>
    </LangCtx.Provider>
  )
}

function Setup() {
  return (
    <div className="center-card">
      <img src="/icon.svg" alt="" width="64" />
      <h1>Almost ready</h1>
      <p>The app is not connected to its database yet. Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> (see README), then rebuild.</p>
    </div>
  )
}
