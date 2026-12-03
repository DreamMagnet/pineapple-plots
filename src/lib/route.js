import { useEffect, useState } from 'react'
// Routes live in the hash: #home, #map, #plots, #plot/<id>, #edit/<id>, #new, #jobs, #money
const read = () => (location.hash.replace(/^#/, '') || 'home').split('/')
export function useRoute() {
  const [r, setR] = useState(read)
  useEffect(() => {
    const on = () => { setR(read()); window.scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return r
}
export const go = path => { location.hash = path }
