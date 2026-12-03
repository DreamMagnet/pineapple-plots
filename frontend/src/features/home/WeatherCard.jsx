import { useEffect, useState } from 'react'
import { dashboardApi } from '../../api'
import Icon from '../../components/Icon'
import { useLang } from '../../i18n/LangContext'

// Rain and heat advice for the first plot with a location.
export default function WeatherCard({ at, sprayDue }) {
  const { L } = useLang()
  const [wx, setWx] = useState(null)
  useEffect(() => { if (at) dashboardApi.weather(at.lat, at.lng).then(setWx).catch(() => setWx(null)) }, [at?.lat, at?.lng]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!wx) return null
  const hot = wx.days.filter(d => d.max >= 33)
  const peak = Math.round(Math.max(...wx.days.map(d => d.max)))
  const rainSoon = wx.days.slice(0, 2).some(d => d.rain >= 60)
  const text = rainSoon && sprayDue ? L('Rain likely in the next 2 days. Hold the flowering spray.', 'അടുത്ത 2 ദിവസം മഴ സാധ്യത. ഹോർമോൺ സ്പ്രേ മാറ്റിവയ്ക്കുക.')
    : hot.length >= 3 ? L(`Up to ${peak}° on ${hot.length} days this week. Cover fruit against sunburn.`, `ഈ ആഴ്ച ${hot.length} ദിവസം ${peak}° വരെ ചൂട്. കായ്കൾ വെയിലേൽക്കാതെ മൂടുക.`)
    : rainSoon ? L('Rain likely in the next 2 days. Skip fertilizer and spraying.', 'അടുത്ത 2 ദിവസം മഴ സാധ്യത. വളവും സ്പ്രേയും മാറ്റിവയ്ക്കുക.')
    : L('No rain or heat warning this week.', 'ഈ ആഴ്ച മഴയോ കടുത്ത ചൂടോ ഇല്ല.')
  return (
    <div className="wx">
      <Icon n={rainSoon ? 'rain' : 'sun'} s={30} />
      <b>{Math.round(wx.now ?? wx.days[0].max)}°</b>
      <span>{text}<small> · {at.plot_name}</small></span>
    </div>
  )
}
