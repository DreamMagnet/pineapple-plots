import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/lang'
import { TopBar, Icon, JobRow, Empty } from '../ui'
import { leaseStatus, STATUS_COLOR, leaseLeft, leaseProgress, cropStage, STAGE, JOB_COLOR } from '../lib/crop'
import { fmt, rupees, parse, addMonths, addDays, today } from '../lib/dates'
import { directions } from '../lib/mapbits'
import { SaleForm, ExpenseForm, EXPENSE_KINDS } from './forms'

export default function PlotPage({ data, jobs, reload, id }) {
  const { L, lang } = useLang()
  const [sheet, setSheet] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const p = data.plots.find(x => x.id === id)
  if (!p) return <><TopBar title="" back="#plots" /><div className="pad"><Empty>{L('Plot not found.', 'തോട്ടം കണ്ടില്ല.')}</Empty></div></>
  const pj = jobs.filter(j => j.plot.id === p.id)
  const t = today()
  const upcoming = pj.filter(j => !j.done && j.date >= addDays(t, -30)).slice(0, 5)
  const st = leaseStatus(p), stage = cropStage(pj)
  const sales = data.sales.filter(s => s.plot_id === p.id)
  const exps = data.expenses.filter(s => s.plot_id === p.id)
  const inc = sales.reduce((s, x) => s + Number(x.amount), 0), out = exps.reduce((s, x) => s + Number(x.amount), 0)

  return (
    <>
      <TopBar title={p.name} sub={[p.village, p.landmark].filter(Boolean).join(' · ')} back="#plots" right={<a className="iconbtn" href={'#edit/' + p.id} aria-label={L('Edit', 'തിരുത്തുക')}><Icon n="edit" /></a>} />
      <div className="pad plot">
        <div className="col">
          <div className="hero" style={st === 'ended' ? { background: '#7a2d14' } : undefined}>
            <small>{L('Lease left', 'പാട്ടം ബാക്കി')}</small>
            <div className="big">{leaseLeft(p, L)}</div>
            <div className="track"><div style={{ width: leaseProgress(p) + '%', background: st === 'running' ? '#f2b705' : STATUS_COLOR[st] }} /></div>
            <small>{fmt(p.lease_start, lang)} → {fmt(p.lease_end, lang)}</small>
          </div>
          <div className="row2">
            {p.lat && p.lng ? <a className="btn gold big" href={directions(p)} target="_blank" rel="noreferrer"><Icon n="nav" s={20} />{L('Navigate', 'വഴി കാണിക്കുക')}</a> : <a className="btn soft big" href={'#edit/' + p.id}><Icon n="gps" s={20} />{L('Add location', 'ലൊക്കേഷൻ ചേർക്കുക')}</a>}
            {p.owner_phone ? <a className="btn soft big" href={'tel:' + p.owner_phone.replace(/\s/g, '')}><Icon n="phone" s={20} />{L('Call owner', 'ഉടമയെ വിളിക്കുക')}</a> : <span className="btn soft big disabled">{L('No phone', 'ഫോൺ ഇല്ല')}</span>}
          </div>
          <dl className="facts">
            <div><dt>{L('Owner', 'ഉടമ')}</dt><dd>{p.owner_name || '—'}{p.owner_phone && <small> · {p.owner_phone}</small>}</dd></div>
            <div><dt>{L('Area', 'വിസ്തീർണം')}</dt><dd>{p.area_acres ? `${p.area_acres} ${L('acres', 'ഏക്കർ')}` : '—'}</dd></div>
            <div><dt>{L('Yearly rent', 'വാർഷിക പാട്ടം')}</dt><dd>{p.rent_per_year ? rupees(p.rent_per_year) : '—'}</dd></div>
            <div><dt>{L('Advance', 'അഡ്വാൻസ്')}</dt><dd>{p.advance ? rupees(p.advance) : '—'}</dd></div>
            <div><dt>{L('Plants', 'ചെടികൾ')}</dt><dd>{p.plant_count ? p.plant_count.toLocaleString('en-IN') : '—'}</dd></div>
            <div><dt>{L('Planted', 'നട്ടത്')}</dt><dd>{fmt(p.planting_date, lang)}</dd></div>
            <div><dt>{L('Crop now', 'ഇപ്പോൾ')}</dt><dd><i className="sw" style={{ background: STAGE[stage][2] }} />{L(STAGE[stage][0], STAGE[stage][1])}</dd></div>
            <div><dt>{L('Variety', 'ഇനം')}</dt><dd>{p.variety || 'Mauritius'}</dd></div>
          </dl>
          {p.notes && <p className="note">{p.notes}</p>}
          <Strip p={p} jobs={pj} />
        </div>
        <div className="col">
          <h2 className="sec">{L('Next jobs', 'അടുത്ത ജോലികൾ')}</h2>
          {upcoming.length ? upcoming.map(j => <JobRow key={j.key} j={j} reload={reload} showPlot={false} />) : <p className="muted">{p.planting_date ? L('No jobs left on this lease.', 'ഈ പാട്ടത്തിൽ ജോലികൾ ബാക്കിയില്ല.') : L('Add the planting date to get the crop calendar.', 'വിള കലണ്ടറിന് നടീൽ തീയതി ചേർക്കുക.')}</p>}
          {pj.length > 5 && <button className="link" onClick={() => setShowAll(s => !s)}>{showAll ? L('Hide full calendar', 'മറയ്ക്കുക') : L(`Full calendar (${pj.length})`, `മുഴുവൻ കലണ്ടർ (${pj.length})`)}</button>}
          {showAll && <div className="alljobs">{pj.map(j => <JobRow key={'a' + j.key} j={j} reload={reload} showPlot={false} />)}</div>}

          <h2 className="sec">{L('Money on this plot', 'ഈ തോട്ടത്തിലെ കണക്ക്')}</h2>
          <div className="stats">
            <div><b className="up">{rupees(inc)}</b>{L('income', 'വരവ്')}</div>
            <div><b className="dn">{rupees(out)}</b>{L('spent', 'ചെലവ്')}</div>
            <div><b>{rupees(inc - out)}</b>{L('profit', 'ലാഭം')}</div>
          </div>
          <div className="row2">
            <button className="btn soft" onClick={() => setSheet('sale')}><Icon n="plus" s={18} />{L('Sale', 'വിൽപ്പന')}</button>
            <button className="btn soft" onClick={() => setSheet('exp')}><Icon n="plus" s={18} />{L('Expense', 'ചെലവ്')}</button>
          </div>
          <ul className="ledger">
            {[...sales.map(s => ({ d: s.sold_on, t: `${L('Sale', 'വിൽപ്പന')}${s.kg ? ` · ${s.kg} kg` : ''}${s.buyer ? ` · ${s.buyer}` : ''}`, a: +s.amount })),
              ...exps.map(e => ({ d: e.spent_on, t: L(...(EXPENSE_KINDS[e.kind] || EXPENSE_KINDS.other)) + (e.notes ? ` · ${e.notes}` : ''), a: -e.amount }))]
              .sort((a, b) => b.d.localeCompare(a.d)).slice(0, 8)
              .map((r, i) => <li key={i}><span>{fmt(r.d, lang, false)}</span><span>{r.t}</span><b className={r.a > 0 ? 'up' : 'dn'}>{r.a > 0 ? '+' : '−'}{rupees(Math.abs(r.a))}</b></li>)}
          </ul>
          <Photos plotId={p.id} />
        </div>
      </div>
      {sheet === 'sale' && <SaleForm plots={data.plots} plotId={p.id} price={data.prices[0]} reload={reload} onClose={() => setSheet(null)} />}
      {sheet === 'exp' && <ExpenseForm plots={data.plots} plotId={p.id} reload={reload} onClose={() => setSheet(null)} />}
    </>
  )
}

// The whole lease as one strip of months with crop events marked.
function Strip({ p, jobs }) {
  const { L, lang } = useLang()
  const start = parse(p.lease_start) || parse(p.planting_date), end = parse(p.lease_end)
  if (!start || !end) return null
  const n = Math.min(72, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth() + 1)
  const t = today()
  const cells = Array.from({ length: n }, (_, i) => {
    const m = addMonths(new Date(start.getFullYear(), start.getMonth(), 1), i)
    const inM = j => j.date.getFullYear() === m.getFullYear() && j.date.getMonth() === m.getMonth()
    const ev = jobs.filter(inM).map(j => j.type)
    const planted = p.planting_date && parse(p.planting_date).getFullYear() === m.getFullYear() && parse(p.planting_date).getMonth() === m.getMonth()
    const color = ev.includes('harvest') ? JOB_COLOR.harvest : ev.includes('spray') ? JOB_COLOR.spray : ev.includes('leaseEnd') ? '#c2410c' : planted ? '#2f7d4f' : null
    return { m, color, now: m.getFullYear() === t.getFullYear() && m.getMonth() === t.getMonth(), fert: ev.includes('fert') }
  })
  return (
    <div className="strip">
      <h2 className="sec">{L('Lease and crop timeline', 'പാട്ടവും വിളയും')}</h2>
      <div className="cells" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {cells.map((c, i) => <div key={i} className={'cell' + (c.now ? ' now' : '') + (c.fert ? ' f' : '')} style={c.color ? { background: c.color } : undefined} title={fmt(c.m, lang)} />)}
      </div>
      <div className="lg">
        <span><i style={{ background: '#2f7d4f' }} />{L('Planted', 'നടീൽ')}</span><span><i style={{ background: JOB_COLOR.spray }} />{L('Spray', 'സ്പ്രേ')}</span>
        <span><i style={{ background: JOB_COLOR.harvest }} />{L('Harvest', 'വിളവെടുപ്പ്')}</span><span><i style={{ background: '#c2410c' }} />{L('Lease end', 'പാട്ടം തീരും')}</span>
        <span><i className="dot" />{L('Fertilizer', 'വളം')}</span>
      </div>
    </div>
  )
}

async function shrink(file) {
  const img = await createImageBitmap(file)
  const s = Math.min(1, 1600 / Math.max(img.width, img.height))
  const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.82))
}

function Photos({ plotId }) {
  const { L } = useLang()
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const load = async () => {
    const { data } = await supabase.storage.from('photos').list(plotId, { sortBy: { column: 'created_at', order: 'desc' } })
    const names = (data || []).filter(f => f.name !== '.emptyFolderPlaceholder').map(f => `${plotId}/${f.name}`)
    if (!names.length) return setItems([])
    const { data: urls } = await supabase.storage.from('photos').createSignedUrls(names, 3600)
    setItems((urls || []).map((u, i) => ({ path: names[i], url: u.signedUrl })))
  }
  useEffect(() => { load() }, [plotId])
  const upload = async e => {
    const files = [...e.target.files]; if (!files.length) return
    setBusy(true)
    for (const f of files) {
      const blob = await shrink(f).catch(() => f)
      await supabase.storage.from('photos').upload(`${plotId}/${Date.now()}.jpg`, blob, { contentType: 'image/jpeg' })
    }
    e.target.value = ''; await load(); setBusy(false)
  }
  return (
    <>
      <h2 className="sec">{L('Photos (land, lease paper)', 'ഫോട്ടോകൾ (സ്ഥലം, പാട്ടക്കരാർ)')}</h2>
      <div className="photos">
        {items.map(i => <a key={i.path} href={i.url} target="_blank" rel="noreferrer"><img src={i.url} alt="" loading="lazy" /></a>)}
        <label className="addphoto"><Icon n="camera" s={26} /><span>{busy ? '…' : L('Add', 'ചേർക്കുക')}</span><input id="photo" type="file" accept="image/*" multiple onChange={upload} hidden /></label>
      </div>
    </>
  )
}
