import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import LangSwitch from '../../components/LangSwitch'
import { useLang } from '../../i18n/LangContext'

export default function LoginPage() {
  const { L } = useLang()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault()
    setBusy(true); setError('')
    try { await login(email.trim(), password) }
    catch (ex) { setError(ex.status === 401 ? L('Wrong email or password.', 'ഇമെയിൽ അല്ലെങ്കിൽ പാസ്‌വേഡ് തെറ്റാണ്.') : ex.message) }
    setBusy(false)
  }

  return (
    <div className="login">
      <div className="login-top"><LangSwitch /></div>
      <form className="center-card" onSubmit={submit}>
        <img src="/icon.svg" alt="" width="72" />
        <h1>{L('Pineapple Plots', 'പൈനാപ്പിൾ തോട്ടങ്ങൾ')}</h1>
        <p className="muted">{L('Family sign in', 'കുടുംബാംഗങ്ങൾക്ക് മാത്രം')}</p>
        <label className="field"><span>{L('Email', 'ഇമെയിൽ')}</span>
          <input id="email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label className="field"><span>{L('Password', 'പാസ്‌വേഡ്')}</span>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
        {error && <p className="late">{error}</p>}
        <button className="btn gold big" disabled={busy}>{busy ? '…' : L('Sign in', 'ലോഗിൻ')}</button>
      </form>
    </div>
  )
}
