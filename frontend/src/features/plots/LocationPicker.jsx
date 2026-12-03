import { useEffect, useState } from 'react'
import { MapContainer, Marker, useMap, useMapEvents } from 'react-leaflet'
import Icon from '../../components/Icon'
import MapLayers from '../../components/MapLayers'
import { useLang } from '../../i18n/LangContext'
import { DEFAULT_CENTER, parseCoords, pinIcon } from '../../lib/maps'

function Pin({ pos, onChange }) {
  const map = useMap()
  useMapEvents({ click: e => onChange([e.latlng.lat, e.latlng.lng]) })
  const key = pos ? pos.join(',') : ''
  useEffect(() => { if (pos) map.panTo(pos) }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!pos) return null
  return <Marker position={pos} icon={pinIcon('#f2b705')} draggable
    eventHandlers={{ dragend: e => { const l = e.target.getLatLng(); onChange([l.lat, l.lng]) } }} />
}

// Three ways to set a plot's place: phone GPS, a pasted Google Maps link, or tapping the map.
export default function LocationPicker({ pos, onChange }) {
  const { L } = useLang()
  const [msg, setMsg] = useState('')
  const [paste, setPaste] = useState('')
  const set = ([a, b]) => onChange([+a.toFixed(6), +b.toFixed(6)])

  const useGps = () => {
    if (!navigator.geolocation) return setMsg(L('This phone cannot share location.', 'ഈ ഫോണിൽ ലൊക്കേഷൻ ലഭ്യമല്ല.'))
    setMsg(L('Finding your location…', 'ലൊക്കേഷൻ കണ്ടെത്തുന്നു…'))
    navigator.geolocation.getCurrentPosition(
      p => {
        set([p.coords.latitude, p.coords.longitude])
        const m = Math.round(p.coords.accuracy)
        setMsg(L(`Saved here (accurate to about ${m} m).`, `ഇവിടെ സേവ് ചെയ്തു (ഏകദേശം ${m} മീ. കൃത്യത).`))
      },
      () => setMsg(L('Could not get location. Allow location access and try again.', 'ലൊക്കേഷൻ കിട്ടിയില്ല. അനുമതി നൽകി വീണ്ടും ശ്രമിക്കുക.')),
      { enableHighAccuracy: true, timeout: 20000 })
  }
  const onPaste = v => {
    setPaste(v)
    const c = parseCoords(v)
    if (c) { set(c); setMsg(L('Location taken from the link.', 'ലിങ്കിൽ നിന്ന് ലൊക്കേഷൻ എടുത്തു.')) }
  }

  return (
    <div className="wide locbox">
      <button type="button" className="btn gold big" onClick={useGps}><Icon n="gps" s={20} />{L('Save my location (stand in the plot)', 'ഇവിടെ സേവ് ചെയ്യുക (തോട്ടത്തിൽ നിന്ന്)')}</button>
      <input id="paste" placeholder={L('…or paste a Google Maps link / coordinates', '…അല്ലെങ്കിൽ Google Maps ലിങ്ക് പേസ്റ്റ് ചെയ്യുക')} value={paste} onChange={e => onPaste(e.target.value)} />
      {msg && <p className="muted">{msg}</p>}
      <div className="pickmap">
        <MapContainer center={pos || DEFAULT_CENTER} zoom={pos ? 17 : 12} style={{ height: '100%', width: '100%' }}>
          <MapLayers /><Pin pos={pos} onChange={set} />
        </MapContainer>
      </div>
      <small className="muted">{pos && `${pos[0].toFixed(5)}, ${pos[1].toFixed(5)} · `}{L('Tap the map to place the pin; drag it to adjust.', 'പിൻ വയ്ക്കാൻ മാപ്പിൽ തൊടുക; നീക്കാൻ വലിക്കുക.')}</small>
    </div>
  )
}
