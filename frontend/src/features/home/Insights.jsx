import { Card } from '../../components/ui'
import { useLang } from '../../i18n/LangContext'
import { num, rupees } from '../../lib/format'

// Short, computed observations from the backend's dashboard.insights.
export default function Insights({ items }) {
  const { L } = useLang()
  return items.map(i => {
    if (i.kind === 'price_vs_avg') {
      const up = i.value >= 0
      return <Card key={i.kind} icon="trend" color={up ? '#2f7d4f' : '#c2410c'}
        title={up ? L(`Price is ₹${i.value} above the 30-day average`, `വില 30 ദിവസ ശരാശരിയേക്കാൾ ₹${i.value} കൂടുതൽ`)
          : L(`Price is ₹${-i.value} below the 30-day average`, `വില 30 ദിവസ ശരാശരിയേക്കാൾ ₹${-i.value} കുറവ്`)}
        sub={`${L('Average', 'ശരാശരി')} ${rupees(i.extra.avg)}/kg · ${up ? L('a good time to sell', 'വിൽക്കാൻ നല്ല സമയം') : L('hold if the fruit can wait', 'കാത്തിരിക്കാമെങ്കിൽ കാത്തിരിക്കുക')}`} />
    }
    if (i.kind === 'rent_due') return <Card key={i.kind} icon="rent" color="#c2410c" href="#jobs"
      title={L(`Rent due this month: ${rupees(i.value)}`, `ഈ മാസം പാട്ടം: ${rupees(i.value)}`)}
      sub={L(`${i.extra.plots} plot(s)`, `${i.extra.plots} തോട്ടം`)} />
    if (i.kind === 'sprays_due') return <Card key={i.kind} icon="spray" color="#f2b705" href="#jobs"
      title={L(`Flowering spray on ${i.value} plot(s) soon`, `${i.value} തോട്ടത്തിൽ ഹോർമോൺ സ്പ്രേ അടുത്തു`)}
      sub={L(`${num(i.extra.plants)} plants · check the rain forecast first`, `${num(i.extra.plants)} ചെടികൾ · മഴ പ്രവചനം നോക്കുക`)} />
    if (i.kind === 'best_plot') return <Card key={i.kind} icon="harvest" color="#2f7d4f" href={'#plot/' + i.extra.plot_id}
      title={L(`Best plot this year: ${i.extra.plot_name}`, `ഈ വർഷത്തെ മികച്ച തോട്ടം: ${i.extra.plot_name}`)}
      sub={L(`${rupees(i.value)} profit per acre`, `ഏക്കറിന് ${rupees(i.value)} ലാഭം`)} />
    return null
  })
}
