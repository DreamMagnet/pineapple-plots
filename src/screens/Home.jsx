import { useEffect, useMemo, useState } from 'react'
import { useLang } from '../lib/lang'
import { TopBar, JobRow, Icon, Empty } from '../ui'
import { cropStage, STAGE, expectedKg, TIPS, leaseStatus } from '../lib/crop'
import { today, addDays, daysBetween, fmt, rupees } from '../lib/dates'
import { forecast } from '../lib/weather'

export default function Home({ data, jobs, reload }) {
  const { L, lang } = useLang()
  const t = today()
  const { plots, prices } = data
  const price = prices[0]
  const prevPrice = prices.find(p => daysBetween(new Date(p.priced_on), new Date(price?.priced_on)) >= 12)

  const week = jobs.filter(j => !j.done && j.date <= addDays(t, 7) && daysBetween(j.date, t) <= 30)
  const coming = jobs.filter(j => !j.done && j.type === 'harvest' && j.date >= addDays(t, -14) && j.date <= addDays(t, 90))
  const kg = coming.reduce((s, j) => s + expectedKg(j), 0)
  const acres = plots.reduce((s, p) => s + (Number(p.area_acres) || 0), 0)
  const plants = plots.reduce((s, p) => s + (p.plant_count || 0), 0)
  const stages = useMemo(() => {
    const c = {}
    for (const p of plots) { if (leaseStatus(p) === 'ended') continue; const st = cropStage(jobs.filter(j => j.plot.id === p.id)); c[st] = (c[st] || 0) + 1 }
    return c
  }, [plots, jobs])
  const active = Object.values(stages).reduce((a, b) => a + b, 0)
  const nextHarvest = jobs.find(j => !j.done && j.type === 'harvest' && j.date >= addDays(t, -14))
  const ending = plots.filter(p => leaseStatus(p) === 'ending')
  const lateHarvest = jobs.filter(j => j.type === 'harvest' && j.afterLease && !j.done && j.date >= t)

  // weather at the first plot with a location
  const here = plots.find(p => p.lat && p.lng)
  const [wx, setWx] = useState(null)
  useEffect(() => { if (here) forecast(here.lat, here.lng).then(setWx).catch(() => setWx(null)) }, [here?.lat, here?.lng])
  const hotDays = wx ? wx.days.filter(d => d.max >= 33).length : 0
  const rainSoon = wx ? wx.days.slice(0, 2).some(d => d.rain >= 60) : false
  const sprayDue = jobs.some(j => !j.done && j.type === 'spray' && Math.abs(daysBetween(t, j.date)) <= 3)
  const week_no = Math.floor(daysBetween(new Date(2024, 0, 1), t) / 7)
  const tip = TIPS[week_no % TIPS.length]

  const hour = new Date().getHours()
  const hello = hour < 12 ? L('Good morning', 'സുപ്രഭാതം') : L('Hello', 'നമസ്കാരം')

  if (!plots.length) return (
    <>
      <TopBar title={hello} sub={fmt(t, lang)} />
      <div className="pad"><Empty>
        <h2>{L('Add your first plot', 'ആദ്യത്തെ തോട്ടം ചേർക്കൂ')}</h2>
        <p>{L('Stand in the plot and save its location, or pick it on the map.', 'തോട്ടത്തിൽ നിന്ന് ലൊക്കേഷൻ സേവ് ചെയ്യുക, അല്ലെങ്കിൽ മാപ്പിൽ തിരഞ്ഞെടുക്കുക.')}</p>
        <a className="btn gold big" href="#new"><Icon n="plus" />{L('Add plot', 'പുതിയ തോട്ടം')}</a>
      </Empty></div>
    </>
  )

  return (
    <>
      <TopBar title={hello} sub={fmt(t, lang)} />
      <div className="pad home">
        <div className="col">
          {wx && (
            <div className="wx">
              <Icon n={rainSoon ? 'rain' : 'sun'} s={30} />
              <b>{Math.round(wx.now ?? wx.days[0].max)}°</b>
              <span>
                {rainSoon && sprayDue ? L('Rain likely in the next 2 days. Hold the flowering spray.', 'അടുത്ത 2 ദിവസം മഴ സാധ്യത. ഹോർമോൺ സ്പ്രേ മാറ്റിവയ്ക്കുക.')
                  : hotDays >= 3 ? L(`Up to ${Math.round(Math.max(...wx.days.map(d => d.max)))}° on ${hotDays} days this week. Cover fruit against sunburn.`, `ഈ ആഴ്ച ${hotDays} ദിവസം ${Math.round(Math.max(...wx.days.map(d => d.max)))}° വരെ ചൂട്. കായ്കൾ വെയിലേൽക്കാതെ മൂടുക.`)
                  : rainSoon ? L('Rain likely in the next 2 days. Skip fertilizer and spraying.', 'അടുത്ത 2 ദിവസം മഴ സാധ്യത. വളവും സ്പ്രേയും മാറ്റിവയ്ക്കുക.')
                  : L('No rain or heat warning this week.', 'ഈ ആഴ്ച മഴയോ കടുത്ത ചൂടോ ഇല്ല.')}
                <small> · {here.name}</small>
              </span>
            </div>
          )}
          <div className="hero">
            <small>{L('Expected harvest, next 3 months', 'അടുത്ത 3 മാസത്തെ വിളവ് പ്രതീക്ഷ')}</small>
            <div className="big">{Math.round(kg).toLocaleString('en-IN')} kg</div>
            <div className="sub">{price ? <>{L('At today\'s price, about', 'ഇന്നത്തെ വിലയിൽ ഏകദേശം')} <b>{rupees(kg * price.rate_per_kg)}</b> <span className="dim">({rupees(price.rate_per_kg)}/kg)</span></> : <a href="#money">{L('Add today\'s price to see the value', 'വില ചേർക്കൂ')}</a>}</div>
            <small className="dim">{L('Rough estimate from plant count and kg per plant', 'ചെടികളുടെ എണ്ണം വച്ചുള്ള ഏകദേശ കണക്ക്')}</small>
          </div>
          <div className="stats">
            <div><b>{plots.length}</b>{L('plots', 'തോട്ടങ്ങൾ')}</div>
            <div><b>{acres.toLocaleString('en-IN', { maximumFractionDigits: 1 })}</b>{L('acres', 'ഏക്കർ')}</div>
            <div><b>{plants >= 100000 ? (plants / 100000).toFixed(1) + ' L' : plants.toLocaleString('en-IN')}</b>{L('plants', 'ചെടികൾ')}</div>
          </div>
          {active > 0 && <>
            <h2 className="sec">{L('Where each plot is', 'തോട്ടങ്ങൾ ഏത് ഘട്ടത്തിൽ')}</h2>
            <div className="stage">{Object.entries(stages).map(([k, n]) => <div key={k} style={{ width: (n / active * 100) + '%', background: STAGE[k][2] }} title={STAGE[k][0]} />)}</div>
            <div className="lg">{Object.entries(stages).map(([k, n]) => <span key={k}><i style={{ background: STAGE[k][2] }} />{L(STAGE[k][0], STAGE[k][1])} {n}</span>)}</div>
          </>}
        </div>
        <div className="col">
          <h2 className="sec">{L('This week', 'ഈ ആഴ്ച')}</h2>
          {week.length ? week.slice(0, 6).map(j => <JobRow key={j.plot.id + j.key} j={j} reload={reload} />) : <p className="muted">{L('Nothing due this week.', 'ഈ ആഴ്ച ജോലികൾ ഇല്ല.')}</p>}
          {week.length > 6 && <a className="link" href="#jobs">{L(`See all ${week.length}`, `എല്ലാം (${week.length})`)}</a>}
          <h2 className="sec">{L('Worth knowing', 'ശ്രദ്ധിക്കേണ്ടവ')}</h2>
          {price && prevPrice && price.rate_per_kg !== prevPrice.rate_per_kg && (
            <div className="job"><div className="ic" style={{ background: price.rate_per_kg > prevPrice.rate_per_kg ? '#2f7d4f' : '#c2410c' }}><Icon n="rupee" /></div>
              <div className="jt"><b>{price.rate_per_kg > prevPrice.rate_per_kg ? L(`Price up ₹${price.rate_per_kg - prevPrice.rate_per_kg}`, `വില ₹${price.rate_per_kg - prevPrice.rate_per_kg} കൂടി`) : L(`Price down ₹${prevPrice.rate_per_kg - price.rate_per_kg}`, `വില ₹${prevPrice.rate_per_kg - price.rate_per_kg} കുറഞ്ഞു`)}</b>
                <small>{rupees(prevPrice.rate_per_kg)} → {rupees(price.rate_per_kg)} · {price.market}</small></div></div>
          )}
          {nextHarvest && (
            <div className="job"><div className="ic" style={{ background: '#e07a1f' }}><Icon n="harvest" /></div>
              <a className="jt" href={'#plot/' + nextHarvest.plot.id}><b>{L('Next harvest', 'അടുത്ത വിളവെടുപ്പ്')}: {nextHarvest.plot.name}</b>
                <small>{fmt(nextHarvest.date, lang)} · {L('about', 'ഏകദേശം')} {Math.round(expectedKg(nextHarvest)).toLocaleString('en-IN')} kg</small></a></div>
          )}
          {ending.map(p => (
            <div className="job" key={p.id}><div className="ic" style={{ background: '#c2410c' }}><Icon n="lease" /></div>
              <a className="jt" href={'#plot/' + p.id}><b>{L('Lease ending', 'പാട്ടം തീരാറായി')}: {p.name}</b>
                <small>{fmt(p.lease_end, lang)} · {L('decide: renew or hand back', 'പുതുക്കണോ എന്ന് തീരുമാനിക്കുക')}</small></a></div>
          ))}
          {lateHarvest.map(j => (
            <div className="job" key={'lh' + j.plot.id + j.key}><div className="ic" style={{ background: '#c2410c' }}><Icon n="warn" /></div>
              <a className="jt" href={'#plot/' + j.plot.id}><b>{L('Harvest falls after lease ends', 'പാട്ടം തീർന്ന ശേഷമാണ് വിളവെടുപ്പ്')}: {j.plot.name}</b>
                <small>{fmt(j.date, lang)} · {L('ask the owner for a few extra months', 'ഉടമയോട് കുറച്ച് മാസം കൂടി ചോദിക്കുക')}</small></a></div>
          ))}
          <div className="tip"><b>{L('Tip of the week', 'ഈ ആഴ്ചത്തെ ടിപ്പ്')}</b><br />{L(tip[0], tip[1])}</div>
        </div>
      </div>
    </>
  )
}
