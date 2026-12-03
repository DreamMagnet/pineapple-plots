import { useAuth } from '../auth/AuthContext'
import { useLang } from '../i18n/LangContext'
import Icon from './Icon'
import LangSwitch from './LangSwitch'

const TABS = [
  ['home', 'home', 'Home', 'ഹോം'],
  ['map', 'map', 'Map', 'മാപ്പ്'],
  ['plots', 'list', 'Plots', 'തോട്ടം'],
  ['jobs', 'check', 'Jobs', 'ജോലി'],
  ['money', 'rupee', 'Money', 'കണക്ക്'],
  ['news', 'news', 'News', 'വാർത്ത'],
]

// Bottom tab bar on phones, left sidebar on laptops (see styles/layout.css).
export default function Nav({ tab }) {
  const { L } = useLang()
  const { logout } = useAuth()
  return (
    <nav className="nav" aria-label={L('Main', 'പ്രധാന മെനു')}>
      <div className="brand"><img src="/icon.svg" alt="" width="34" /><span>Pineapple Plots</span></div>
      {TABS.map(([key, icon, en, ml]) => (
        <a key={key} href={'#' + key} className={tab === key ? 'on' : ''} aria-current={tab === key ? 'page' : undefined}>
          <Icon n={icon} /><span>{L(en, ml)}</span>
        </a>
      ))}
      <div className="side-extra">
        <LangSwitch />
        <button className="btn ghost" onClick={logout}><Icon n="logout" s={18} />{L('Sign out', 'ലോഗൗട്ട്')}</button>
      </div>
    </nav>
  )
}
