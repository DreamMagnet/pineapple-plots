import { useLang } from '../i18n/LangContext'

export default function LangSwitch() {
  const { lang, setLang } = useLang()
  return (
    <div className="lang" role="group" aria-label="Language">
      <button aria-pressed={lang === 'ml'} onClick={() => setLang('ml')}>മല</button>
      <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
    </div>
  )
}
