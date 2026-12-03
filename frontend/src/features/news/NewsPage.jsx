import { useState } from 'react'
import { newsApi } from '../../api'
import TopBar from '../../components/TopBar'
import { Empty, ErrorBox, Loading } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../i18n/LangContext'
import { timeAgo } from '../../lib/format'

const TOPICS = [
  ['pineapple', 'Pineapple', 'പൈനാപ്പിൾ'],
  ['farming', 'Farming & schemes', 'കൃഷി, പദ്ധതികൾ'],
  ['world', 'World market', 'ലോക വിപണി'],
]

export function NewsItem({ item }) {
  const { L } = useLang()
  return (
    <a className="news" href={item.link} target="_blank" rel="noreferrer">
      <b>{item.title}</b>
      <small>{[item.source, timeAgo(item.published, L)].filter(Boolean).join(' · ')}</small>
    </a>
  )
}

export default function NewsPage() {
  const { L, lang } = useLang()
  const [topic, setTopic] = useState('pineapple')
  const { data: items, error, loading, reload } = useApi(() => newsApi.list(topic, lang), [topic, lang])

  return (
    <>
      <TopBar title={L('News', 'വാർത്ത')} sub={L('Latest from Google News, last 30 days', 'Google News-ൽ നിന്ന്, കഴിഞ്ഞ 30 ദിവസം')} />
      <div className="pad narrow">
        <div className="seg" role="group">
          {TOPICS.map(([k, en, ml]) => <button key={k} aria-pressed={topic === k} onClick={() => setTopic(k)}>{L(en, ml)}</button>)}
        </div>
        <ErrorBox error={error} retry={reload} />
        {loading && !items && <Loading />}
        {items && !items.length && <Empty>{L('No news found for this topic right now.', 'ഇപ്പോൾ വാർത്തകൾ ഇല്ല.')}</Empty>}
        <div className="newslist">{(items || []).map(i => <NewsItem key={i.link} item={i} />)}</div>
        <p className="muted small">{L('Stories open on the publisher\'s site.', 'വാർത്ത പ്രസാധകരുടെ സൈറ്റിൽ തുറക്കും.')}</p>
      </div>
    </>
  )
}
