import { createContext, useContext, useMemo, useState } from 'react'

// Every label is written inline as L('English', 'മലയാളം'), so both languages sit side by side in the code.
const LangCtx = createContext({ lang: 'ml', L: (en, ml) => ml, setLang: () => {} })

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => { try { return localStorage.getItem('lang') || 'ml' } catch { return 'ml' } })
  const value = useMemo(() => ({
    lang,
    L: (en, ml) => (lang === 'en' ? en : ml),
    setLang: l => {
      setLangState(l)
      document.documentElement.lang = l
      try { localStorage.setItem('lang', l) } catch { /* ignore */ }
    },
  }), [lang])
  return <LangCtx.Provider value={value}>{children}</LangCtx.Provider>
}

export const useLang = () => useContext(LangCtx)
