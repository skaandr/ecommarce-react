import usePageTitle from '../hooks/usePageTitle.js'
import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  usePageTitle('Page Not Found')
  return <div className="not-found"><h1>404</h1><h2>Page not found</h2><Link to="/" className="fc-btn fc-btn-primary">Return home</Link></div>
}
