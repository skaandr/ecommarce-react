import { Component } from 'react'
import { Link } from 'react-router-dom'

// Keeps one broken page (for example corrupted saved data) from blanking the whole app.
export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error('FreshCart page error:', error) }
  render() {
    if (!this.state.failed) return this.props.children
    return <div className="container page-container"><div className="listing-empty"><i className="bi bi-exclamation-triangle" /><h3>Something went wrong on this page</h3><p>Your cart and account are safe. Try again or go back to the shop.</p><div className="d-flex gap-2 justify-content-center"><button className="fc-btn fc-btn-primary" onClick={() => this.setState({ failed: false })}>Try again</button><Link className="fc-btn fc-btn-outline" to="/products" onClick={() => this.setState({ failed: false })}>Back to shop</Link></div></div></div>
  }
}
