import Icon from './Icon'
import LangSwitch from './LangSwitch'

export default function TopBar({ title, sub, back, right }) {
  return (
    <header className="topbar">
      {back && <a className="iconbtn" href={back} aria-label="Back"><Icon n="back" /></a>}
      <div className="tt"><h1>{title}</h1>{sub && <small>{sub}</small>}</div>
      <div className="tr">{right}<span className="phone-only"><LangSwitch /></span></div>
    </header>
  )
}
