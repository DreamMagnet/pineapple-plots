import { useState, useRef, useEffect } from 'react'
import { useLang } from '../lib/lang'
import { TopBar, Icon, Empty } from '../ui'
import { rupees, fmt } from '../lib/dates'
import { SaleForm, ExpenseForm, PriceForm, EXPENSE_KINDS } from './forms'

export default function Money({ data, reload }) {
  const { L, lang } = useLang()
  const [sheet, setSheet] = useState(null)
  const years = [...new Set([...data.sales.map(s => s.sold_on.slice(0, 4)), ...data.expenses.map(e => e.spent_on.slice(0, 4)), String(new Date().getFullYear())])].sort().reverse()
  const [year, setYear] = useState(years[0])
  const inYear = d => year === 'all' || d.startsWith(year)
  const sales = data.sales.filter(s => inYear(s.sold_on)), exps = data.expenses.filter(e => inYear(e.spent_on))
  const rows = data.plots.map(p => {
    const inc = sales.filter(s => s.plot_id === p.id).reduce((a, s) => a + +s.amount, 0)
    const out = exps.filter(e => e.plot_id === p.id).reduce((a, e) => a + +e.amount, 0)
    const kg = sales.filter(s => s.plot_id === p.id).reduce((a, s) => a + (+s.kg || 0), 0)
    return { p, inc, out, kg, profit: inc - out, perAcre: p.area_acres ? (inc - out) / p.area_acres : null }
  }).filter(r => r.inc || r.out)
  const tot = rows.reduce((a, r) => ({ inc: a.inc + r.inc, out: a.out + r.out }), { inc: 0, out: 0 })
  const byKind = Object.entries(exps.reduce((a, e) => ({ ...a, [e.kind]: (a[e.kind] || 0) + +e.amount }), {})).sort((a, b) => b[1] - a[1])
  const maxKind = byKind[0]?.[1] || 1

  return (
    <>
      <TopBar title={L('Money', 'കണക്ക്')} right={
        <select className="yearsel" id="year" value={year} onChange={e => setYear(e.target.value)} aria-label={L('Year', 'വർഷം')}>
          {years.map(y => <option key={y} value={y}>{y}</option>)}<option value="all">{L('All', 'എല്ലാം')}</option>
        </select>} />
      <div className="pad money">
        <div className="col">
          <div className="stats">
            <div><b className="up">{rupees(tot.inc)}</b>{L('income', 'വരവ്')}</div>
            <div><b className="dn">{rupees(tot.out)}</b>{L('spent', 'ചെലവ്')}</div>
            <div><b>{rupees(tot.inc - tot.out)}</b>{L('profit', 'ലാഭം')}</div>
          </div>
          <div className="row3">
            <button className="btn gold" onClick={() => setSheet('sale')}><Icon n="plus" s={18} />{L('Sale', 'വിൽപ്പന')}</button>
            <button className="btn soft" onClick={() => setSheet('exp')}><Icon n="plus" s={18} />{L('Expense', 'ചെലവ്')}</button>
            <button className="btn soft" onClick={() => setSheet('price')}><Icon n="plus" s={18} />{L('Price', 'വില')}</button>
          </div>
          <h2 className="sec">{L('Profit by plot', 'തോട്ടം തിരിച്ചുള്ള ലാഭം')}</h2>
          {rows.length ? (
            <div className="scroll"><table className="tbl">
              <thead><tr><th>{L('Plot', 'തോട്ടം')}</th><th className="r">{L('Income', 'വരവ്')}</th><th className="r">{L('Spent', 'ചെലവ്')}</th><th className="r">{L('Profit', 'ലാഭം')}</th><th className="r">{L('Per acre', 'ഏക്കറിന്')}</th></tr></thead>
              <tbody>{rows.sort((a, b) => b.profit - a.profit).map(r => (
                <tr key={r.p.id}><td><a href={'#plot/' + r.p.id}>{r.p.name}</a></td><td className="r">{rupees(r.inc)}</td><td className="r">{rupees(r.out)}</td><td className={'r ' + (r.profit >= 0 ? 'up' : 'dn')}>{rupees(r.profit)}</td><td className="r">{r.perAcre == null ? '—' : rupees(r.perAcre)}</td></tr>
              ))}</tbody>
            </table></div>
          ) : <Empty>{L('No sales or expenses yet for this year.', 'ഈ വർഷം കണക്കുകൾ ഇല്ല.')}</Empty>}
          {byKind.length > 0 && <>
            <h2 className="sec">{L('Where the money went', 'ചെലവ് എവിടെ')}</h2>
            {byKind.map(([k, v]) => <div className="hbar" key={k}><span>{L(...(EXPENSE_KINDS[k] || EXPENSE_KINDS.other))}</span><div><i style={{ width: (v / maxKind * 100) + '%' }} /></div><b>{rupees(v)}</b></div>)}
          </>}
        </div>
        <div className="col">
          <h2 className="sec">{L('Pineapple price diary', 'പൈനാപ്പിൾ വില ഡയറി')}</h2>
          {data.prices.length ? <PriceChart prices={data.prices} /> : <p className="muted">{L('Type in the day\'s rate to build a price history.', 'ദിവസവും വില ചേർത്താൽ ചാർട്ട് കാണാം.')}</p>}
          <ul className="ledger">{data.prices.slice(0, 8).map(p => <li key={p.id}><span>{fmt(p.priced_on, lang, false)}</span><span>{p.market} · {p.grade}</span><b>{rupees(p.rate_per_kg)}/kg</b></li>)}</ul>
          <p className="muted small">{L('Check rates: ', 'വില നോക്കാൻ: ')}<a href="https://www.napanta.com/commodity-agri-market/kerala/pineapple/aluva" target="_blank" rel="noreferrer">NaPanta</a> · <a href="https://agmarknet.gov.in/" target="_blank" rel="noreferrer">Agmarknet</a></p>
        </div>
      </div>
      {sheet === 'sale' && <SaleForm plots={data.plots} price={data.prices[0]} reload={reload} onClose={() => setSheet(null)} />}
      {sheet === 'exp' && <ExpenseForm plots={data.plots} reload={reload} onClose={() => setSheet(null)} />}
      {sheet === 'price' && <PriceForm reload={reload} onClose={() => setSheet(null)} />}
    </>
  )
}

function PriceChart({ prices }) {
  const ref = useRef(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    if (ref.current) ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const pts = [...prices].reverse().slice(-30)
  const H = 160, pad = { l: 36, r: 12, t: 14, b: 22 }
  const vals = pts.map(p => +p.rate_per_kg)
  const lo = Math.floor(Math.min(...vals) / 5) * 5, hi = Math.ceil(Math.max(...vals) / 5) * 5 || lo + 5
  const x = i => pad.l + (pts.length < 2 ? 0 : (i / (pts.length - 1)) * (w - pad.l - pad.r))
  const y = v => pad.t + (1 - (v - lo) / ((hi - lo) || 1)) * (H - pad.t - pad.b)
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(+p.rate_per_kg).toFixed(1)}`).join('')
  const last = pts[pts.length - 1]
  return (
    <div ref={ref} className="chart">
      <svg viewBox={`0 0 ${w} ${H}`} width="100%" height={H} role="img" aria-label="Price trend">
        {[lo, (lo + hi) / 2, hi].map(v => <g key={v}><line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} className="grid" /><text x={pad.l - 6} y={y(v) + 4} textAnchor="end">₹{v}</text></g>)}
        <path d={`${d}L${x(pts.length - 1)},${H - pad.b}L${pad.l},${H - pad.b}Z`} className="area" />
        <path d={d} className="line" />
        <circle cx={x(pts.length - 1)} cy={y(+last.rate_per_kg)} r="5" className="dotp" />
        <text x={pad.l} y={H - 4}>{pts[0].priced_on.slice(5)}</text>
        <text x={w - pad.r} y={H - 4} textAnchor="end">{last.priced_on.slice(5)}</text>
      </svg>
    </div>
  )
}
