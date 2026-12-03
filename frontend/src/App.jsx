import { AuthProvider, useAuth } from './auth/AuthContext'
import Nav from './components/Nav'
import LoginPage from './features/auth/LoginPage'
import HomePage from './features/home/HomePage'
import JobsPage from './features/jobs/JobsPage'
import MapPage from './features/map/MapPage'
import MoneyPage from './features/money/MoneyPage'
import NewsPage from './features/news/NewsPage'
import PlotForm from './features/plots/PlotForm'
import PlotPage from './features/plots/PlotPage'
import PlotsPage from './features/plots/PlotsPage'
import { useRoute } from './hooks/useRoute'
import { LangProvider } from './i18n/LangContext'

const ROUTES = {
  home: () => <HomePage />,
  map: () => <MapPage />,
  plots: () => <PlotsPage />,
  plot: id => <PlotPage id={id} />,
  edit: id => <PlotForm id={id} />,
  new: () => <PlotForm />,
  jobs: () => <JobsPage />,
  money: () => <MoneyPage />,
  news: () => <NewsPage />,
}
const TAB_FOR = { plot: 'plots', edit: 'plots', new: 'plots' }

function Shell() {
  const { user } = useAuth()
  const [screen, id] = useRoute()
  if (user === undefined) return <div className="splash"><img src="/icon.svg" alt="" width="72" /></div>
  if (!user) return <LoginPage />
  const page = (ROUTES[screen] || ROUTES.home)(id)
  return (
    <div className="shell">
      <Nav tab={TAB_FOR[screen] || screen} />
      <main className="main" key={screen + (id || '')}>{page}</main>
    </div>
  )
}

export default function App() {
  return <LangProvider><AuthProvider><Shell /></AuthProvider></LangProvider>
}
