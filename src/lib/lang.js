import { createContext, useContext } from 'react'
export const LangCtx = createContext({ lang: 'ml', L: (en, ml) => ml, setLang: () => {} })
export const useLang = () => useContext(LangCtx)
export const makeL = lang => (en, ml) => (lang === 'en' ? en : ml)
