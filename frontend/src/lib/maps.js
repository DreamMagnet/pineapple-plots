import L from 'leaflet'

export const DEFAULT_CENTER = [9.98, 76.58] // Vazhakulam area

export const TILE_LAYERS = [
  { name: 'Satellite', attribution: 'Tiles © Esri', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}' },
  { name: 'Map', attribution: '© OpenStreetMap', url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png' },
]

export const pinIcon = color => L.divIcon({
  className: 'pin',
  html: `<svg viewBox="0 0 24 24" width="36" height="36"><path fill="${color}" stroke="#fff" stroke-width="1.5" d="M12 1.5a7 7 0 0 0-7 7c0 5.3 7 14 7 14s7-8.7 7-14a7 7 0 0 0-7-7z"/><circle cx="12" cy="8.5" r="2.8" fill="#fff"/></svg>`,
  iconSize: [36, 36], iconAnchor: [18, 34], popupAnchor: [0, -30],
})

export const directionsUrl = p => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`

// Accepts "9.98, 76.58" or a full Google Maps link containing @lat,lng or q=lat,lng
export function parseCoords(text) {
  const m = text.match(/(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/)
  return m ? [Number(m[1]), Number(m[2])] : null
}
