import L from 'leaflet'
import { TileLayer, LayersControl } from 'react-leaflet'

export const KERALA = [9.98, 76.58] // Vazhakulam area, used when no plot has a location

export const pinIcon = color => L.divIcon({
  className: 'pin',
  html: `<svg viewBox="0 0 24 24" width="36" height="36"><path fill="${color}" stroke="#fff" stroke-width="1.5" d="M12 1.5a7 7 0 0 0-7 7c0 5.3 7 14 7 14s7-8.7 7-14a7 7 0 0 0-7-7z"/><circle cx="12" cy="8.5" r="2.8" fill="#fff"/></svg>`,
  iconSize: [36, 36], iconAnchor: [18, 34], popupAnchor: [0, -30],
})

export function Layers() {
  return (
    <LayersControl position="topright">
      <LayersControl.BaseLayer checked name="Satellite">
        <TileLayer attribution="Tiles &copy; Esri" maxZoom={19} url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name="Map">
        <TileLayer attribution="&copy; OpenStreetMap" maxZoom={19} url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
      </LayersControl.BaseLayer>
    </LayersControl>
  )
}

export const directions = p => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`
