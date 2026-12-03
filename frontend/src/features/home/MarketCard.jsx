import { newsApi } from '../../api'
import Icon from '../../components/Icon'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../i18n/LangContext'
import { fmt } from '../../lib/dates'
import { rupees } from '../../lib/format'
import { NewsItem } from '../news/NewsPage'

// Market at a glance: the farmer's own Vazhakulam rate, Kerala mandi rates, and price headlines.
export default function MarketCard({ price, previous }) {
  const { L, lang } = useLang()
  const { data } = useApi(newsApi.market)
  const change = price && previous ? Number(price.rate_per_kg) - Number(previous.rate_per_kg) : 0
  const rows = data?.mandi?.rows || []
  const latestDay = rows[0]?.date
  const today = rows.filter(r => r.date === latestDay)
  const lo = today.length ? Math.min(...today.map(r => r.modal)) : null
  const hi = today.length ? Math.max(...today.map(r => r.modal)) : null

  return (
    <section className="market">
      <div className="market-h"><h2 className="sec">{L('Pineapple market', 'പൈനാപ്പിൾ വിപണി')}</h2><a className="link" href="#news">{L('All news', 'എല്ലാ വാർത്തയും')}</a></div>
      <div className="market-grid">
        <div className="mbox">
          <small>{L('Vazhakulam (your entry)', 'വാഴക്കുളം (നിങ്ങൾ ചേർത്തത്)')}</small>
          {price ? <>
            <b>{rupees(price.rate_per_kg)}<span>/kg</span></b>
            <small className={change > 0 ? 'up' : change < 0 ? 'dn' : ''}>
              {change ? `${change > 0 ? '▲' : '▼'} ₹${Math.abs(change)} ${L('in 2 weeks', '2 ആഴ്ചയിൽ')}` : fmt(price.priced_on, lang)}
            </small>
          </> : <a className="link" href="#money">{L("Add today's rate", 'ഇന്നത്തെ വില ചേർക്കൂ')}</a>}
        </div>
        {today.length > 0 && (
          <div className="mbox">
            <small>{L('Kerala mandis', 'കേരള മണ്ടികൾ')} · {fmt(latestDay, lang, false)}</small>
            <b>{lo === hi ? rupees(lo) : `${rupees(lo)}–${Math.round(hi)}`}<span>/kg</span></b>
            <small>{today.slice(0, 3).map(r => `${r.market} ${rupees(r.modal)}`).join(' · ')}</small>
          </div>
        )}
      </div>
      {data?.headlines?.length > 0 && <>
        <small className="muted"><Icon n="trend" s={14} /> {L('Rates in the news', 'വാർത്തകളിലെ വില')}</small>
        {data.headlines.slice(0, 2).map(h => <NewsItem key={h.link} item={h} />)}
      </>}
    </section>
  )
}
