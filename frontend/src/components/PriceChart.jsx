import { useEffect, useRef, useState } from 'react'

// Line of the last 30 typed-in prices, drawn at the box's real width.
export default function PriceChart({ prices }) {
  const ref = useRef(null)
  const [w, setW] = useState(320)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    if (ref.current) ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  const pts = [...prices].reverse().slice(-30)
  if (!pts.length) return null
  const H = 160, pad = { l: 40, r: 12, t: 14, b: 22 }
  const vals = pts.map(p => Number(p.rate_per_kg))
  const lo = Math.floor(Math.min(...vals) / 5) * 5
  const hi = Math.max(Math.ceil(Math.max(...vals) / 5) * 5, lo + 5)
  const x = i => pad.l + (pts.length < 2 ? 0 : (i / (pts.length - 1)) * (w - pad.l - pad.r))
  const y = v => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b)
  const d = vals.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
  return (
    <div ref={ref} className="chart">
      <svg viewBox={`0 0 ${w} ${H}`} width="100%" height={H} role="img" aria-label="Price trend">
        {[lo, (lo + hi) / 2, hi].map(v => (
          <g key={v}><line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} className="grid" /><text x={pad.l - 6} y={y(v) + 4} textAnchor="end">₹{v}</text></g>
        ))}
        <path d={`${d}L${x(pts.length - 1)},${H - pad.b}L${pad.l},${H - pad.b}Z`} className="area" />
        <path d={d} className="line" />
        <circle cx={x(pts.length - 1)} cy={y(vals.at(-1))} r="5" className="dotp" />
        <text x={pad.l} y={H - 4}>{pts[0].priced_on.slice(5)}</text>
        <text x={w - pad.r} y={H - 4} textAnchor="end">{pts.at(-1).priced_on.slice(5)}</text>
      </svg>
    </div>
  )
}
