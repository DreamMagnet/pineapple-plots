import { useState } from 'react'
import { moneyApi, plotsApi } from '../../api'
import Icon from '../../components/Icon'
import PriceChart from '../../components/PriceChart'
import TopBar from '../../components/TopBar'
import { Empty, ErrorBox, Loading, Stats } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../i18n/LangContext'
import { EXPENSE_KINDS, pick } from '../../i18n/labels'
import { fmt } from '../../lib/dates'
import { rupees } from '../../lib/format'
import { ExpenseForm, PriceForm, SaleForm } from './forms'

const THIS_YEAR = new Date().getFullYear()

export default function MoneyPage() {
  const { L, lang } = useLang()
  const [year, setYear] = useState(String(THIS_YEAR))
  const [sheet, setSheet] = useState(null)
  const summary = useApi(() => moneyApi.summary(year === 'all' ? null : year), [year])
  const prices = useApi(moneyApi.prices)
  const plots = useApi(plotsApi.list)
  const s = summary.data
  const years = [...new Set([THIS_YEAR, ...(s?.years || [])])].sort((a, b) => b - a)
  const maxKind = Math.max(1, ...Object.values(s?.by_kind || {}).map(Number))
  const refresh = () => Promise.all([summary.reload(), prices.reload()])

  return (
    <>
      <TopBar title={L('Money', 'കണക്ക്')} right={
        <select className="yearsel" id="year" value={year} onChange={e => setYear(e.target.value)} aria-label={L('Year', 'വർഷം')}>
          {years.map(y => <option key={y} value={y}>{y}</option>)}<option value="all">{L('All', 'എല്ലാം')}</option>
        </select>} />
      <ErrorBox error={summary.error} retry={summary.reload} />
      <div className="pad two-col">
        <div className="col">
          {!s ? <Loading /> : <Stats items={[
            [rupees(s.income), L('income', 'വരവ്'), 'up'],
            [rupees(s.spent), L('spent', 'ചെലവ്'), 'dn'],
            [rupees(s.profit), L('profit', 'ലാഭം')],
          ]} />}
          <div className="row3">
            <button className="btn gold" onClick={() => setSheet('sale')}><Icon n="plus" s={18} />{L('Sale', 'വിൽപ്പന')}</button>
            <button className="btn soft" onClick={() => setSheet('expense')}><Icon n="plus" s={18} />{L('Expense', 'ചെലവ്')}</button>
            <button className="btn soft" onClick={() => setSheet('price')}><Icon n="plus" s={18} />{L('Price', 'വില')}</button>
          </div>
          <h2 className="sec">{L('Profit by plot', 'തോട്ടം തിരിച്ചുള്ള ലാഭം')}</h2>
          {s && (s.plots.length ? (
            <div className="scroll"><table className="tbl">
              <thead><tr><th>{L('Plot', 'തോട്ടം')}</th><th className="r">{L('Income', 'വരവ്')}</th><th className="r">{L('Spent', 'ചെലവ്')}</th><th className="r">{L('Profit', 'ലാഭം')}</th><th className="r">{L('Per acre', 'ഏക്കറിന്')}</th></tr></thead>
              <tbody>{s.plots.map(r => (
                <tr key={r.plot_id}>
                  <td><a href={'#plot/' + r.plot_id}>{r.plot_name}</a></td>
                  <td className="r">{rupees(r.income)}</td><td className="r">{rupees(r.spent)}</td>
                  <td className={'r ' + (Number(r.profit) >= 0 ? 'up' : 'dn')}>{rupees(r.profit)}</td>
                  <td className="r">{r.per_acre == null ? '—' : rupees(r.per_acre)}</td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <Empty>{L('No sales or expenses for this year yet.', 'ഈ വർഷം കണക്കുകൾ ഇല്ല.')}</Empty>)}
          {s && Object.keys(s.by_kind).length > 0 && <>
            <h2 className="sec">{L('Where the money went', 'ചെലവ് എവിടെ')}</h2>
            {Object.entries(s.by_kind).map(([k, v]) => (
              <div className="hbar" key={k}><span>{pick(L, EXPENSE_KINDS[k] || EXPENSE_KINDS.other)}</span><div><i style={{ width: `${Number(v) / maxKind * 100}%` }} /></div><b>{rupees(v)}</b></div>
            ))}
          </>}
        </div>
        <div className="col">
          <h2 className="sec">{L('Pineapple price diary', 'പൈനാപ്പിൾ വില ഡയറി')}</h2>
          {prices.data?.length ? <PriceChart prices={prices.data} /> : <p className="muted">{L("Type in the day's rate to build a price history.", 'ദിവസവും വില ചേർത്താൽ ചാർട്ട് കാണാം.')}</p>}
          <ul className="ledger">{(prices.data || []).slice(0, 8).map(p => (
            <li key={p.id}><span>{fmt(p.priced_on, lang, false)}</span><span>{p.market} · {p.grade}</span><b>{rupees(p.rate_per_kg)}/kg</b></li>
          ))}</ul>
          <p className="muted small">{L('Check rates: ', 'വില നോക്കാൻ: ')}
            <a href="https://www.napanta.com/commodity-agri-market/kerala/pineapple/aluva" target="_blank" rel="noreferrer">NaPanta</a> · <a href="https://agmarknet.gov.in/" target="_blank" rel="noreferrer">Agmarknet</a></p>
        </div>
      </div>
      {sheet === 'sale' && <SaleForm plots={plots.data || []} price={prices.data?.[0]} onSaved={refresh} onClose={() => setSheet(null)} />}
      {sheet === 'expense' && <ExpenseForm plots={plots.data || []} onSaved={refresh} onClose={() => setSheet(null)} />}
      {sheet === 'price' && <PriceForm onSaved={refresh} onClose={() => setSheet(null)} />}
    </>
  )
}
