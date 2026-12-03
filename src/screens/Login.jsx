import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/lang'
import { LangSwitch } from '../ui'

export default function Login() {
  const { L } = useLang()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw })
    if (error) setErr(L('Wrong email or password.', 'ഇമെയിൽ അല്ലെങ്കിൽ പാസ്‌വേഡ് തെറ്റാണ്.'))
    setBusy(false)
  }
  return (
    <div className="login">
      <div className="login-top"><LangSwitch /></div>
      <form className="center-card" onSubmit={submit}>
        <img src="/icon.svg" alt="" width="72" />
        <h1>{L('Pineapple Plots', 'പൈനാപ്പിൾ തോട്ടങ്ങൾ')}</h1>
        <p className="muted">{L('Family sign in', 'കുടുംബാംഗങ്ങൾക്ക് മാത്രം')}</p>
        <label className="field"><span>{L('Email', 'ഇമെയിൽ')}</span><input id="email" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} /></label>
        <label className="field"><span>{L('Password', 'പാസ്‌വേഡ്')}</span><input id="pw" type="password" autoComplete="current-password" required value={pw} onChange={e => setPw(e.target.value)} /></label>
        {err && <p className="late">{err}</p>}
        <button className="btn gold big" disabled={busy}>{busy ? '…' : L('Sign in', 'ലോഗിൻ')}</button>
      </form>
    </div>
  )
}
