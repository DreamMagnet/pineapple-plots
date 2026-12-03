import { dashboardApi } from '../../api'
import Icon from '../../components/Icon'
import JobRow from '../../components/JobRow'
import TopBar from '../../components/TopBar'
import { Card, Empty, ErrorBox, Loading, Stats } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../i18n/LangContext'
import { STAGE } from '../../i18n/labels'
import { fmt, today } from '../../lib/dates'
import { num, rupees } from '../../lib/format'
import WeatherCard from './WeatherCard'

function Alert({ a, L, lang }) {
  const href = '#plot/' + a.plot_id
  if (a.kind === 'next_harvest') return <Card icon="harvest" color="#e07a1f" href={href} title={`${L('Next harvest', 'അടുത്ത വിളവെടുപ്പ്')}: ${a.plot_name}`} sub={`${fmt(a.date, lang)} · ${L('about', 'ഏകദേശം')} ${num(a.kg)} kg`} />
  if (a.kind === 'lease_ending') return <Card icon="lease" color="#c2410c" href={href} title={`${L('Lease ending', 'പാട്ടം തീരാറായി')}: ${a.plot_name}`} sub={`${fmt(a.date, lang)} · ${L('decide: renew or hand back', 'പുതുക്കണോ എന്ന് തീരുമാനിക്കുക')}`} />
  return <Card icon="warn" color="#c2410c" href={href} title={`${L('Harvest falls after lease ends', 'പാട്ടം തീർന്ന ശേഷമാണ് വിളവെടുപ്പ്')}: ${a.plot_name}`} sub={`${fmt(a.date, lang)} · ${L('ask the owner for a few extra months', 'ഉടമയോട് കുറച്ച് മാസം കൂടി ചോദിക്കുക')}`} />
}

export default function HomePage() {
  const { L, lang } = useLang()
  const { data: d, error, reload } = useApi(dashboardApi.get)
  const hello = new Date().getHours() < 12 ? L('Good morning', 'സുപ്രഭാതം') : L('Hello', 'നമസ്കാരം')
  const top = <TopBar title={hello} sub={fmt(today(), lang)} />

  if (error) return <>{top}<ErrorBox error={error} retry={reload} /></>
  if (!d) return <>{top}<Loading /></>
  if (!d.totals.plots) return (
    <>{top}<div className="pad"><Empty>
      <h2>{L('Add your first plot', 'ആദ്യത്തെ തോട്ടം ചേർക്കൂ')}</h2>
      <p>{L('Stand in the plot and save its location, or pick it on the map.', 'തോട്ടത്തിൽ നിന്ന് ലൊക്കേഷൻ സേവ് ചെയ്യുക, അല്ലെങ്കിൽ മാപ്പിൽ തിരഞ്ഞെടുക്കുക.')}</p>
      <a className="btn gold big" href="#new"><Icon n="plus" />{L('Add plot', 'പുതിയ തോട്ടം')}</a>
    </Empty></div></>
  )

  const stageTotal = Object.values(d.stages).reduce((a, b) => a + b, 0)
  const price = d.latest_price, prev = d.previous_price
  const change = price && prev ? Number(price.rate_per_kg) - Number(prev.rate_per_kg) : 0
  const sprayDue = d.this_week.some(j => j.type === 'spray')

  return (
    <>
      {top}
      <div className="pad two-col">
        <div className="col">
          <WeatherCard at={d.weather_at} sprayDue={sprayDue} />
          <div className="hero">
            <small>{L('Expected harvest, next 3 months', 'അടുത്ത 3 മാസത്തെ വിളവ് പ്രതീക്ഷ')}</small>
            <div className="big">{num(d.expected_kg_90d)} kg</div>
            <div className="sub">
              {price
                ? <>{L("At today's price, about", 'ഇന്നത്തെ വിലയിൽ ഏകദേശം')} <b>{rupees(d.expected_value)}</b> <span className="dim">({rupees(price.rate_per_kg)}/kg)</span></>
                : <a href="#money">{L('Add today\'s price to see the value', 'വില ചേർക്കൂ')}</a>}
            </div>
            <small className="dim">{L('Rough estimate from plant count and kg per plant', 'ചെടികളുടെ എണ്ണം വച്ചുള്ള ഏകദേശ കണക്ക്')}</small>
          </div>
          <Stats items={[
            [d.totals.plots, L('plots', 'തോട്ടങ്ങൾ')],
            [num(d.totals.acres, 1), L('acres', 'ഏക്കർ')],
            [d.totals.plants >= 100000 ? (d.totals.plants / 100000).toFixed(1) + ' L' : num(d.totals.plants), L('plants', 'ചെടികൾ')],
          ]} />
          {stageTotal > 0 && <>
            <h2 className="sec">{L('Where each plot is', 'തോട്ടങ്ങൾ ഏത് ഘട്ടത്തിൽ')}</h2>
            <div className="stage">{Object.entries(d.stages).map(([k, n]) => <div key={k} style={{ width: `${n / stageTotal * 100}%`, background: STAGE[k][2] }} />)}</div>
            <div className="lg">{Object.entries(d.stages).map(([k, n]) => <span key={k}><i style={{ background: STAGE[k][2] }} />{L(STAGE[k][0], STAGE[k][1])} {n}</span>)}</div>
          </>}
        </div>
        <div className="col">
          <h2 className="sec">{L('This week', 'ഈ ആഴ്ച')}</h2>
          {d.this_week.length
            ? d.this_week.slice(0, 6).map(j => <JobRow key={j.plot_id + j.key} job={j} onChange={reload} />)
            : <p className="muted">{L('Nothing due this week.', 'ഈ ആഴ്ച ജോലികൾ ഇല്ല.')}</p>}
          {d.this_week.length > 6 && <a className="link" href="#jobs">{L(`See all ${d.this_week.length}`, `എല്ലാം (${d.this_week.length})`)}</a>}
          <h2 className="sec">{L('Worth knowing', 'ശ്രദ്ധിക്കേണ്ടവ')}</h2>
          {change !== 0 && <Card icon="rupee" color={change > 0 ? '#2f7d4f' : '#c2410c'}
            title={change > 0 ? L(`Price up ₹${change}`, `വില ₹${change} കൂടി`) : L(`Price down ₹${-change}`, `വില ₹${-change} കുറഞ്ഞു`)}
            sub={`${rupees(prev.rate_per_kg)} → ${rupees(price.rate_per_kg)} · ${price.market}`} />}
          {d.alerts.map(a => <Alert key={a.kind + a.plot_id + a.date} a={a} L={L} lang={lang} />)}
          <div className="tip"><b>{L('Tip of the week', 'ഈ ആഴ്ചത്തെ ടിപ്പ്')}</b><br />{L(d.tip.en, d.tip.ml)}</div>
        </div>
      </div>
    </>
  )
}
