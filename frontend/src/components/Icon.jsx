const PATHS = {
  home: <path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10" />,
  map: <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14" />,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  check: <path d="m5 12 5 5 9-10" />,
  rupee: <path d="M6 4h12M6 9h12M9 4c6 0 6 10 0 10H6l8 7" />,
  fert: <path d="M12 3s7 7.6 7 12a7 7 0 0 1-14 0c0-4.4 7-12 7-12z" />,
  spray: <><circle cx="12" cy="12" r="2.5" /><circle cx="12" cy="5.5" r="2.5" /><circle cx="12" cy="18.5" r="2.5" /><circle cx="5.5" cy="12" r="2.5" /><circle cx="18.5" cy="12" r="2.5" /></>,
  harvest: <><path d="M12 2l1.5 4 3-2-1 4h-7l-1-4 3 2z" /><ellipse cx="12" cy="15" rx="5.5" ry="7" /></>,
  rent: <path d="M6 4h12M6 9h12M9 4c6 0 6 10 0 10H6l8 7" />,
  lease: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
  leaseEnd: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7" />,
  pest: <><ellipse cx="12" cy="13" rx="5" ry="7" /><path d="M12 6V3M7 10 3 8M17 10l4-2M7 15H3M17 15h4" /></>,
  nav: <path d="M12 2 4 21l8-4 8 4z" />,
  phone: <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11 11 0 0 0 .6 3.6 1 1 0 0 1-.25 1z" />,
  rain: <path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 18 9a3 3 0 0 1-1 6zM8 19l-1 2M12 19l-1 2M16 19l-1 2" />,
  sun: <><circle cx="12" cy="12" r="4.5" /><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" /></>,
  warn: <path d="M12 3 2 21h20zM12 10v5M12 18h.01" />,
  plus: <path d="M12 5v14M5 12h14" />,
  back: <path d="M15 5l-7 7 7 7" />,
  edit: <path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></>,
  gps: <><circle cx="12" cy="12" r="7" /><circle cx="12" cy="12" r="2.5" /><path d="M12 1v4M12 19v4M1 12h4M19 12h4" /></>,
  news: <><path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2" /><path d="M8 9h5M8 13h5M8 16h3" /></>,
  trend: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  logout: <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />,
}

export default function Icon({ n, s = 22 }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[n]}</svg>
  )
}
