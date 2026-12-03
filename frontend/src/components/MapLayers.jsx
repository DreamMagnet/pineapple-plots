import { LayersControl, TileLayer } from 'react-leaflet'
import { TILE_LAYERS } from '../lib/maps'

export default function MapLayers() {
  return (
    <LayersControl position="topright">
      {TILE_LAYERS.map((t, i) => (
        <LayersControl.BaseLayer key={t.name} checked={i === 0} name={t.name}>
          <TileLayer attribution={t.attribution} url={t.url} maxZoom={19} />
        </LayersControl.BaseLayer>
      ))}
    </LayersControl>
  )
}
