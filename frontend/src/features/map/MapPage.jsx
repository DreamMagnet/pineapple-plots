import L from 'leaflet'
import { useEffect } from 'react'
import { MapContainer, Marker, Popup, useMap } from 'react-leaflet'
import { plotsApi } from '../../api'
import Icon from '../../components/Icon'
import MapLayers from '../../components/MapLayers'
import TopBar from '../../components/TopBar'
import { ErrorBox } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../i18n/LangContext'
import { LEASE_STATUS } from '../../i18n/labels'
import { leaseLeftText } from '../../lib/format'
import { DEFAULT_CENTER, directionsUrl, pinIcon } from '../../lib/maps'

function FitToPlots({ points }) {
  const map = useMap()
  useEffect(() => {
    if (points.length > 1) map.fitBounds(L.latLngBounds(points), { padding: [40, 40] })
    else if (points.length) map.setView(points[0], 15)
  }, [points.length]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}

export default function MapPage() {
  const { L: T } = useLang()
  const { data: plots = [], error, reload } = useApi(plotsApi.list)
  const located = plots.filter(p => p.lat != null && p.lng != null)
  const points = located.map(p => [p.lat, p.lng])
  const count = s => plots.filter(p => p.lease_status === s).length

  return (
    <div className="mapscreen">
      <TopBar title={T('Map', 'മാപ്പ്')} right={<a className="btn gold" href="#new"><Icon n="plus" s={18} />{T('Add plot', 'പുതിയ തോട്ടം')}</a>} />
      <ErrorBox error={error} retry={reload} />
      <div className="chips pad-x">
        {Object.entries(LEASE_STATUS).map(([k, [en, ml, color]]) => (
          <span className="chip" key={k}><i style={{ background: color }} />{T(en, ml)} {count(k)}</span>
        ))}
      </div>
      <div className="bigmap">
        <MapContainer center={points[0] || DEFAULT_CENTER} zoom={13} style={{ height: '100%', width: '100%' }}>
          <MapLayers />
          <FitToPlots points={points} />
          {located.map(p => (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={pinIcon(LEASE_STATUS[p.lease_status][2])}>
              <Popup>
                <b style={{ fontSize: 16 }}>{p.name}</b><br />
                {p.village && <>{p.village}<br /></>}
                {T('Lease left', 'പാട്ടം ബാക്കി')}: {leaseLeftText(p.lease_left, T)}<br />
                <a href={'#plot/' + p.id}>{T('Open', 'തുറക്കുക')}</a> · <a href={directionsUrl(p)} target="_blank" rel="noreferrer">{T('Navigate', 'വഴി')}</a>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      {plots.length > located.length && (
        <p className="muted pad-x">{T(`${plots.length - located.length} plot(s) have no location yet.`, `${plots.length - located.length} തോട്ടത്തിന് ലൊക്കേഷൻ ഇല്ല.`)}</p>
      )}
    </div>
  )
}
