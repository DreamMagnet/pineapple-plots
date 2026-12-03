// Free forecast from Open-Meteo (no key). Cached for an hour per location.
export async function forecast(lat, lng) {
  const k = `wx:${lat.toFixed(2)},${lng.toFixed(2)}`
  try {
    const c = JSON.parse(sessionStorage.getItem(k) || 'null')
    if (c && Date.now() - c.at < 3600e3) return c.data
  } catch { /* ignore */ }
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=temperature_2m_max,precipitation_probability_max&current=temperature_2m&timezone=auto&forecast_days=7`
  const r = await fetch(url)
  if (!r.ok) throw new Error('weather')
  const j = await r.json()
  const data = {
    now: j.current?.temperature_2m,
    days: j.daily.time.map((d, i) => ({ date: d, max: j.daily.temperature_2m_max[i], rain: j.daily.precipitation_probability_max[i] })),
  }
  try { sessionStorage.setItem(k, JSON.stringify({ at: Date.now(), data })) } catch { /* ignore */ }
  return data
}
