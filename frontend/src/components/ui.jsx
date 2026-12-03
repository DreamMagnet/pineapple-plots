// Small building blocks used across pages.
import { useLang } from '../i18n/LangContext'
import Icon from './Icon'

export function Field({ label, children, wide }) {
  return <label className={'field' + (wide ? ' wide' : '')}><span>{label}</span>{children}</label>
}

export function Sheet({ title, onClose, children }) {
  return (
    <div className="sheet-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-label={title}>
        <div className="sheet-h"><h2>{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </div>
    </div>
  )
}

export function Empty({ children }) {
  return <div className="empty">{children}</div>
}

export function Stats({ items }) {
  return (
    <div className="stats">
      {items.map(([value, label, cls]) => <div key={label}><b className={cls}>{value}</b>{label}</div>)}
    </div>
  )
}

export function Loading() {
  const { L } = useLang()
  return <p className="muted pad">{L('Loading…', 'ലോഡ് ചെയ്യുന്നു…')}</p>
}

export function ErrorBox({ error, retry }) {
  const { L } = useLang()
  if (!error) return null
  return (
    <div className="err"><Icon n="warn" /> {L('Could not load: ', 'ലോഡ് ആയില്ല: ')}{error.message}
      {retry && <button className="link" onClick={retry}>{L('Try again', 'വീണ്ടും')}</button>}
    </div>
  )
}

export function Card({ icon, color, title, sub, href, right }) {
  const Body = href ? 'a' : 'div'
  return (
    <div className="job">
      <div className="ic" style={{ background: color }}><Icon n={icon} /></div>
      <Body className="jt" href={href}><b>{title}</b>{sub && <small>{sub}</small>}</Body>
      {right}
    </div>
  )
}
