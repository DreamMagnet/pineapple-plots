import { useEffect, useState } from 'react'
import { MapContainer, Marker, useMapEvents, useMap } from 'react-leaflet'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/lang'
import { go } from '../lib/route'
import { TopBar, Field, Icon } from '../ui'
import { Layers, pinIcon, KERALA } from '../lib/mapbits'
import { addMonths, iso, parse } from '../lib/dates'

const BLANK = { name: '', village: '', landmark: '', lat: null, lng: null, owner_name: '', owner_phone: '', area_acres: '', lease_start: '', lease_end: '', rent_per_year: '', advance: '', planting_date: '', plant_count: '', kg_per_plant: 1.3, variety: 'Mauritius', notes: '' }

// Accepts "9.98, 76.58" or a full Google Maps link containing @lat,lng or q=lat,lng
export function parseCoords(s) {
  const m = s.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/)
  return m ? [Number(m[1]), Number(m[2])] : null
}

function Picker({ pos, set }) {
  const map = useMap()
  useMapEvents({ click: e => set([e.latlng.lat, e.latlng.lng]) })
  const key = pos ? pos.join(',') : ''
  useEffect(() => { if (pos) map.panTo(pos) }, [key])
  return pos ? <Marker position={pos} icon={pinIcon('#f2b705')} draggable eventHandlers={{ dragend: e => { const l = e.target.getLatLng(); set([l.lat, l.lng]) } }} /> : null
}

export default function PlotForm({ data, reload, id }) {
  const { L } = useLang()
  const existing = id && data.plots.find(p => p.id === id)
  const [f, setF] = useState(() => existing ? { ...BLANK, ...Object.fromEntries(Object.entries(existing).map(([k, v]) => [k, v ?? ''])) } : BLANK)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [paste, setPaste] = useState('')
  const [confirmDel, setConfirmDel] = useState(false)
  const set = (k, v) => setF(o => ({ ...o, [k]: v }))
  const pos = f.lat && f.lng ? [Number(f.lat), Number(f.lng)] : null
  const setPos = ([a, b]) => setF(o => ({ ...o, lat: +a.toFixed(6), lng: +b.toFixed(6) }))

  const gps = () => {
    if (!navigator.geolocation) return setMsg(L('This phone cannot share location.', 'ഈ ഫോണിൽ ലൊക്കേഷൻ ലഭ്യമല്ല.'))
    setMsg(L('Finding your location…', 'ലൊക്കേഷൻ കണ്ടെത്തുന്നു…'))
    navigator.geolocation.getCurrentPosition(
      p => { setPos([p.coords.latitude, p.coords.longitude]); setMsg(L(`Saved here (accurate to about ${Math.round(p.coords.accuracy)} m).`, `ഇവിടെ സേവ് ചെയ്തു (ഏകദേശം ${Math.round(p.coords.accuracy)} മീ. കൃത്യത).`)) },
      () => setMsg(L('Could not get location. Allow location access and try again.', 'ലൊക്കേഷൻ കിട്ടിയില്ല. അനുമതി നൽകി വീണ്ടും ശ്രമിക്കുക.')),
      { enableHighAccuracy: true, timeout: 20000 })
  }
  const usePaste = v => { setPaste(v); const c = parseCoords(v); if (c) { setPos(c); setMsg(L('Location taken from the link.', 'ലിങ്കിൽ നിന്ന് ലൊക്കേഷൻ എടുത്തു.')) } }
  const leaseStart = v => { set('lease_start', v); if (v && !f.lease_end) set('lease_end', iso(addMonths(parse(v), 36))) }

  const save = async e => {
    e.preventDefault(); setBusy(true); setMsg('')
    const row = { ...f }
    for (const k of Object.keys(row)) if (row[k] === '') row[k] = null
    delete row.id; delete row.created_at
    const q = existing ? supabase.from('plots').update(row).eq('id', existing.id).select().single() : supabase.from('plots').insert(row).select().single()
    const { data: saved, error } = await q
    setBusy(false)
    if (error) return setMsg(error.message)
    await reload(); go('plot/' + saved.id)
  }
  const del = async () => {
    if (!confirmDel) return setConfirmDel(true)
    await supabase.from('plots').delete().eq('id', existing.id)
    await reload(); go('plots')
  }

  return (
    <>
      <TopBar title={existing ? L('Edit plot', 'തോട്ടം തിരുത്തുക') : L('New plot', 'പുതിയ തോട്ടം')} back={existing ? '#plot/' + existing.id : '#plots'} />
      <form className="pad form plotform" onSubmit={save}>
        <h2 className="sec wide">{L('Where', 'സ്ഥലം')}</h2>
        <Field label={L('Plot name *', 'തോട്ടത്തിന്റെ പേര് *')} wide><input id="name" required placeholder={L('e.g. Kalloorkad near temple', 'ഉദാ: കല്ലൂർക്കാട് അമ്പലത്തിനടുത്ത്')} value={f.name} onChange={e => set('name', e.target.value)} /></Field>
        <Field label={L('Village / panchayat', 'സ്ഥലം / പഞ്ചായത്ത്')}><input id="village" value={f.village} onChange={e => set('village', e.target.value)} /></Field>
        <Field label={L('Landmark', 'അടയാളം')}><input id="landmark" value={f.landmark} onChange={e => set('landmark', e.target.value)} /></Field>
        <div className="wide locbox">
          <button type="button" className="btn gold big" onClick={gps}><Icon n="gps" s={20} />{L('Save my location (stand in the plot)', 'ഇവിടെ സേവ് ചെയ്യുക (തോട്ടത്തിൽ നിന്ന്)')}</button>
          <input id="paste" placeholder={L('…or paste a Google Maps link / coordinates', '…അല്ലെങ്കിൽ Google Maps ലിങ്ക് പേസ്റ്റ് ചെയ്യുക')} value={paste} onChange={e => usePaste(e.target.value)} />
          {msg && <p className="muted">{msg}</p>}
          <div className="pickmap">
            <MapContainer center={pos || KERALA} zoom={pos ? 17 : 12} style={{ height: '100%', width: '100%' }}>
              <Layers /><Picker pos={pos} set={setPos} />
            </MapContainer>
          </div>
          <small className="muted">{pos ? `${pos[0].toFixed(5)}, ${pos[1].toFixed(5)} · ` : ''}{L('Tap the map to place the pin; drag it to adjust.', 'പിൻ വയ്ക്കാൻ മാപ്പിൽ തൊടുക; നീക്കാൻ വലിക്കുക.')}</small>
        </div>

        <h2 className="sec wide">{L('Owner and lease', 'ഉടമയും പാട്ടവും')}</h2>
        <Field label={L('Owner name', 'ഉടമയുടെ പേര്')}><input id="owner_name" value={f.owner_name} onChange={e => set('owner_name', e.target.value)} /></Field>
        <Field label={L('Owner phone', 'ഉടമയുടെ ഫോൺ')}><input id="owner_phone" type="tel" inputMode="tel" value={f.owner_phone} onChange={e => set('owner_phone', e.target.value)} /></Field>
        <Field label={L('Lease start', 'പാട്ടം തുടങ്ങിയത്')}><input id="lease_start" type="date" value={f.lease_start} onChange={e => leaseStart(e.target.value)} /></Field>
        <Field label={L('Lease end', 'പാട്ടം തീരുന്നത്')}><input id="lease_end" type="date" value={f.lease_end} onChange={e => set('lease_end', e.target.value)} /></Field>
        <Field label={L('Yearly rent (₹)', 'വാർഷിക പാട്ടം (₹)')}><input id="rent" type="number" inputMode="decimal" value={f.rent_per_year} onChange={e => set('rent_per_year', e.target.value)} /></Field>
        <Field label={L('Advance paid (₹)', 'അഡ്വാൻസ് (₹)')}><input id="advance" type="number" inputMode="decimal" value={f.advance} onChange={e => set('advance', e.target.value)} /></Field>
        <Field label={L('Area (acres)', 'വിസ്തീർണം (ഏക്കർ)')}><input id="area" type="number" step="0.01" inputMode="decimal" value={f.area_acres} onChange={e => set('area_acres', e.target.value)} /></Field>
        <small className="muted wide">{L('100 cents = 1 acre.', '100 സെന്റ് = 1 ഏക്കർ.')}</small>

        <h2 className="sec wide">{L('Crop', 'വിള')}</h2>
        <Field label={L('Planting date', 'നടീൽ തീയതി')}><input id="planting_date" type="date" value={f.planting_date} onChange={e => set('planting_date', e.target.value)} /></Field>
        <Field label={L('Number of plants', 'ചെടികളുടെ എണ്ണം')}><input id="plants" type="number" inputMode="numeric" value={f.plant_count} onChange={e => set('plant_count', e.target.value)} /></Field>
        <Field label={L('Expected kg per plant', 'ഒരു ചെടിയിൽ നിന്ന് (kg)')}><input id="kgpp" type="number" step="0.1" inputMode="decimal" value={f.kg_per_plant} onChange={e => set('kg_per_plant', e.target.value)} /></Field>
        <Field label={L('Variety', 'ഇനം')}><input id="variety" value={f.variety} onChange={e => set('variety', e.target.value)} /></Field>
        <Field label={L('Notes', 'കുറിപ്പ്')} wide><textarea id="notes" rows="3" value={f.notes} onChange={e => set('notes', e.target.value)} /></Field>

        <button className="btn gold big wide" disabled={busy}>{busy ? '…' : L('Save plot', 'സേവ് ചെയ്യുക')}</button>
        {existing && <button type="button" className="btn danger wide" onClick={del}><Icon n="trash" s={18} />{confirmDel ? L('Tap again to delete this plot and all its records', 'എല്ലാ വിവരങ്ങളും മായ്ക്കാൻ വീണ്ടും തൊടുക') : L('Delete plot', 'തോട്ടം മായ്ക്കുക')}</button>}
      </form>
    </>
  )
}
