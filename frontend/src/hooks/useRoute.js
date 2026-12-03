import { useEffect, useState } from 'react'

// Hash routes: #home, #map, #plots, #plot/<id>, #edit/<id>, #new, #jobs, #money
const read = () => (location.hash.replace(/^#/, '') || 'home').split('/')

export function useRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return route
}

export const navigate = path => { location.hash = path }
