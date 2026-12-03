import { useState } from 'react'
import { moneyApi, plotsApi } from '../../api'
import Icon from '../../components/Icon'
import JobRow from '../../components/JobRow'
import LeaseStrip from '../../components/LeaseStrip'
import Photos from '../../components/Photos'
import TopBar from '../../components/TopBar'
import { Empty, ErrorBox, Loading, Stats } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../i18n/LangContext'
import { EXPENSE_KINDS, LEASE_STATUS, STAGE, pick } from '../../i18n/labels'
import { addDays, fmt, parse, today } from '../../lib/dates'
import { leaseLeftText, num, rupees } from '../../lib/format'
import { directionsUrl } from '../../lib/maps'
import { ExpenseForm, SaleForm } from '../money/forms'

function Ledger({ plotId, version }) {
  const { L, lang } = useLang()
  const { data } = useApi(() => Promise.all([moneyApi.sales(plotId), moneyApi.expenses(plotId)]), [plotId, version])
  if (!data) return null
  const [sales, expenses] = data
  const rows = [
    ...sales.map(s => ({ d: s.sold_on, t: [L('Sale', 'വിൽപ്പന'), s.kg && `${num(s.kg)} kg`, s.buyer].filter(Boolean).join(' · '), a: Number(s.amount) })),
    ...expenses.map(e => ({ d: e.spent_on, t: [pick(L, EXPENSE_KINDS[e.kind]), e.notes].filter(Boolean).join(' · '), a: -Number(e.amount) })),
  ].sort((a, b) => b.d.localeCompare(a.d)).slice(0, 8)
  return (
    <ul className="ledger">
      {rows.map((r, i) => <li key={i}><span>{fmt(r.d, lang, false)}</span><span>{r.t}</span><b className={r.a > 0 ? 'up' : 'dn'}>{r.a > 0 ? '+' : '−'}{rupees(Math.abs(r.a))}</b></li>)}
    </ul>
  )
}

export default function PlotPage({ id }) {
  const { L, lang } = useLang()
  const { data: p, error, reload } = useApi(() => plotsApi.get(id), [id])
  const [sheet, setSheet] = useState(null)
  const [version, setVersion] = useState(0)
  const [showAll, setShowAll] = useState(false)

  if (error) return <><TopBar title="" back="#plots" />{error.status === 404 ? <div className="pad"><Empty>{L('Plot not found.', 'തോട്ടം കണ്ടില്ല.')}</Empty></div> : <ErrorBox error={error} retry={reload} />}</>
  if (!p) return <><TopBar title="" back="#plots" /><Loading /></>

  const t = today()
  const upcoming = p.jobs.filter(j => !j.done && parse(j.date) >= addDays(t, -30)).slice(0, 5)
  const stage = STAGE[p.stage]
  const afterSave = async () => { await reload(); setVersion(v => v + 1) }

  return (
    <>
      <TopBar title={p.name} sub={[p.village, p.landmark].filter(Boolean).join(' · ')} back="#plots"
        right={<a className="iconbtn" href={'#edit/' + p.id} aria-label={L('Edit', 'തിരുത്തുക')}><Icon n="edit" /></a>} />
      <div className="pad two-col">
        <div className="col">
          <div className={'hero' + (p.lease_status === 'ended' ? ' ended' : '')}>
            <small>{L('Lease left', 'പാട്ടം ബാക്കി')}</small>
            <div className="big">{leaseLeftText(p.lease_left, L)}</div>
            <div className="track"><div style={{ width: p.lease_progress + '%', background: p.lease_status === 'running' ? '#f2b705' : LEASE_STATUS[p.lease_status][2] }} /></div>
            <small>{fmt(p.lease_start, lang)} → {fmt(p.lease_end, lang)}</small>
          </div>
          <div className="row2">
            {p.lat != null
              ? <a className="btn gold big" href={directionsUrl(p)} target="_blank" rel="noreferrer"><Icon n="nav" s={20} />{L('Navigate', 'വഴി കാണിക്കുക')}</a>
              : <a className="btn soft big" href={'#edit/' + p.id}><Icon n="gps" s={20} />{L('Add location', 'ലൊക്കേഷൻ ചേർക്കുക')}</a>}
            {p.owner_phone
              ? <a className="btn soft big" href={'tel:' + p.owner_phone.replace(/\s/g, '')}><Icon n="phone" s={20} />{L('Call owner', 'ഉടമയെ വിളിക്കുക')}</a>
              : <span className="btn soft big disabled">{L('No phone', 'ഫോൺ ഇല്ല')}</span>}
          </div>
          <dl className="facts">
            <div><dt>{L('Owner', 'ഉടമ')}</dt><dd>{p.owner_name || '—'}{p.owner_phone && <small> · {p.owner_phone}</small>}</dd></div>
            <div><dt>{L('Area', 'വിസ്തീർണം')}</dt><dd>{p.area_acres ? `${Number(p.area_acres)} ${L('acres', 'ഏക്കർ')}` : '—'}</dd></div>
            <div><dt>{L('Yearly rent', 'വാർഷിക പാട്ടം')}</dt><dd>{p.rent_per_year ? rupees(p.rent_per_year) : '—'}</dd></div>
            <div><dt>{L('Advance', 'അഡ്വാൻസ്')}</dt><dd>{p.advance ? rupees(p.advance) : '—'}</dd></div>
            <div><dt>{L('Plants', 'ചെടികൾ')}</dt><dd>{p.plant_count ? num(p.plant_count) : '—'}</dd></div>
            <div><dt>{L('Planted', 'നട്ടത്')}</dt><dd>{fmt(p.planting_date, lang)}</dd></div>
            <div><dt>{L('Crop now', 'ഇപ്പോൾ')}</dt><dd><i className="sw" style={{ background: stage[2] }} />{pick(L, stage)}</dd></div>
            <div><dt>{L('Variety', 'ഇനം')}</dt><dd>{p.variety}</dd></div>
          </dl>
          {p.notes && <p className="note">{p.notes}</p>}
          <LeaseStrip plot={p} />
        </div>
        <div className="col">
          <h2 className="sec">{L('Next jobs', 'അടുത്ത ജോലികൾ')}</h2>
          {upcoming.length
            ? upcoming.map(j => <JobRow key={j.key} job={j} onChange={reload} showPlot={false} />)
            : <p className="muted">{p.planting_date ? L('No jobs left on this lease.', 'ഈ പാട്ടത്തിൽ ജോലികൾ ബാക്കിയില്ല.') : L('Add the planting date to get the crop calendar.', 'വിള കലണ്ടറിന് നടീൽ തീയതി ചേർക്കുക.')}</p>}
          {p.jobs.length > 5 && <button className="link" onClick={() => setShowAll(s => !s)}>{showAll ? L('Hide full calendar', 'മറയ്ക്കുക') : L(`Full calendar (${p.jobs.length})`, `മുഴുവൻ കലണ്ടർ (${p.jobs.length})`)}</button>}
          {showAll && p.jobs.map(j => <JobRow key={'all-' + j.key} job={j} onChange={reload} showPlot={false} />)}

          <h2 className="sec">{L('Money on this plot', 'ഈ തോട്ടത്തിലെ കണക്ക്')}</h2>
          <Stats items={[
            [rupees(p.income), L('income', 'വരവ്'), 'up'],
            [rupees(p.spent), L('spent', 'ചെലവ്'), 'dn'],
            [rupees(Number(p.income) - Number(p.spent)), L('profit', 'ലാഭം')],
          ]} />
          <div className="row2">
            <button className="btn soft" onClick={() => setSheet('sale')}><Icon n="plus" s={18} />{L('Sale', 'വിൽപ്പന')}</button>
            <button className="btn soft" onClick={() => setSheet('expense')}><Icon n="plus" s={18} />{L('Expense', 'ചെലവ്')}</button>
          </div>
          <Ledger plotId={p.id} version={version} />
          <Photos plotId={p.id} />
        </div>
      </div>
      {sheet === 'sale' && <SaleForm plots={[p]} plotId={p.id} onSaved={afterSave} onClose={() => setSheet(null)} />}
      {sheet === 'expense' && <ExpenseForm plots={[p]} plotId={p.id} onSaved={afterSave} onClose={() => setSheet(null)} />}
    </>
  )
}
