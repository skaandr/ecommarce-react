import { Outlet, useLocation } from 'react-router-dom'
import Header from '../components/layout/Header.jsx'
import Footer from '../components/layout/Footer.jsx'
import ErrorBoundary from '../components/ui/ErrorBoundary.jsx'

export default function MainLayout() {
  const location = useLocation()
  return (
    <>
      <Header />
      <main className="main-shell">
        <ErrorBoundary key={location.pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </>
  )
}
