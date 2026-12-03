import { MapContainer, Marker, Popup, useMap } from 'react-leaflet'
import { useEffect } from 'react'
import L from 'leaflet'
import { useLang } from '../lib/lang'
import { TopBar, Icon } from '../ui'
import { leaseStatus, STATUS_COLOR, leaseLeft } from '../lib/crop'
import { Layers, pinIcon, KERALA, directions } from '../lib/mapbits'

function Fit({ pts }) {
  const map = useMap()
  useEffect(() => { if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [40, 40] }); else if (pts.length) map.setView(pts[0], 15) }, [pts.length])
  return null
}

export default function MapScreen({ data }) {
  const { L: T } = useLang()
  const located = data.plots.filter(p => p.lat && p.lng)
  const pts = located.map(p => [p.lat, p.lng])
  const count = s => data.plots.filter(p => leaseStatus(p) === s).length
  return (
    <div className="mapscreen">
      <TopBar title={T('Map', 'മാപ്പ്')} right={<a className="btn gold" href="#new"><Icon n="plus" s={18} />{T('Add plot', 'പുതിയ തോട്ടം')}</a>} />
      <div className="chips pad-x">
        <span className="chip"><i style={{ background: STATUS_COLOR.running }} />{T('Running', 'നടക്കുന്നു')} {count('running')}</span>
        <span className="chip"><i style={{ background: STATUS_COLOR.ending }} />{T('Ends within 6 months', '6 മാസത്തിനകം തീരും')} {count('ending')}</span>
        <span className="chip"><i style={{ background: STATUS_COLOR.ended }} />{T('Ended', 'തീർന്നു')} {count('ended')}</span>
      </div>
      <div className="bigmap">
        <MapContainer center={pts[0] || KERALA} zoom={13} style={{ height: '100%', width: '100%' }}>
          <Layers />
          <Fit pts={pts} />
          {located.map(p => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={pinIcon(STATUS_COLOR[leaseStatus(p)])}>
              <Popup>
                <b style={{ fontSize: 16 }}>{p.name}</b><br />
                {p.village && <>{p.village}<br /></>}
                {T('Lease left', 'പാട്ടം ബാക്കി')}: {leaseLeft(p, T)}<br />
                <a href={'#plot/' + p.id}>{T('Open', 'തുറക്കുക')}</a> · <a href={directions(p)} target="_blank" rel="noreferrer">{T('Navigate', 'വഴി')}</a>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      {data.plots.length > located.length && <p className="muted pad-x">{T(`${data.plots.length - located.length} plot(s) have no location yet.`, `${data.plots.length - located.length} തോട്ടത്തിന് ലൊക്കേഷൻ ഇല്ല.`)}</p>}
    </div>
  )
}
