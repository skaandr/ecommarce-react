import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageContainer from '../../components/ui/PageContainer.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import { loadOrders } from '../../services/orders.js'
import { money } from '../../utils/format.js'
const pretty = value => String(value || '—').replaceAll('_', ' ').replace(/\b\w/g, c => c.toUpperCase())
export default function OrdersPage() {
  usePageTitle('My Orders')
  const { user } = useAuth()
  const [orders, setOrders] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState('')
  useEffect(() => {
    let active = true
    loadOrders(user?.id).then(list => active && setOrders(list)).catch(e => active && setError(e.message || 'We could not load your orders.')).finally(() => active && setLoading(false))
    return () => { active = false }
  }, [user?.id])
  return <PageContainer className="store-page orders-page"><div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/>My orders</div><div className="store-page-heading"><div><span className="eyebrow">YOUR FRESHCART HISTORY</span><h1>My Orders</h1><p>Review the orders placed with your account.</p></div><Link to="/products" className="text-link">Continue shopping <i className="bi bi-arrow-right"/></Link></div>
    {loading ? <LoadingSpinner label="Loading your orders…"/> : error ? <ErrorMessage message={error}/> : !orders.length ? <div className="store-empty"><EmptyState icon="bi-receipt" title="No orders yet" message="Your orders will appear here after you complete checkout."/><Link to="/products" className="fc-btn fc-btn-primary">Start shopping</Link></div> : <div className="orders-list">{orders.map(order => <article className="order-list-card order-list-card-expanded" key={order.orderId}><div className="order-list-main"><span className="eyebrow">Order #{order.number || order.orderId}</span><b>{(order.products || []).length} {(order.products || []).length === 1 ? 'product' : 'products'}</b><small>{order.createdAt ? new Date(order.createdAt).toLocaleString() : 'Date unavailable'}</small></div><div><small>Order total</small><b>{money(order.total)}</b></div><div className="order-list-meta"><span className="order-status-pill">{pretty(order.orderStatus)}</span><small>{pretty(order.paymentMethod)}</small><small>Payment: {pretty(order.paymentStatus)}</small></div><Link to={`/orders/${encodeURIComponent(order.orderId)}`} className="fc-btn fc-btn-outline">View details <i className="bi bi-arrow-right"/></Link></article>)}</div>}
  </PageContainer>
}
