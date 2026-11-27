import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import PageContainer from '../../components/ui/PageContainer.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import { loadOrders } from '../../services/orders.js'
import { money } from '../../utils/format.js'
import { useAuth } from '../../context/AuthContext.jsx'
import usePageTitle from '../../hooks/usePageTitle.js'

const fallbackImage = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Crect width='100%25' height='100%25' fill='%23f3f7ef'/%3E%3Ctext x='50%25' y='52%25' text-anchor='middle' fill='%2378906f' font-family='Arial' font-size='13'%3EFreshCart%3C/text%3E%3C/svg%3E`
export default function OrderDetailsPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { state } = useLocation()
  const [order, setOrder] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState('')
  usePageTitle(`Order ${order?.number || ''}`)
  // The API has no single-order endpoint, so the order is found in the user's order list.
  useEffect(() => {
    let active = true
    loadOrders(user?.id).then(list => active && setOrder(list.find(item => item.orderId === id) || null)).catch(e => active && setError(e.message)).finally(() => active && setLoading(false))
    return () => { active = false }
  }, [id, user?.id])
  if (loading) return <PageContainer className="store-page order-page"><LoadingSpinner label="Loading your order…"/></PageContainer>
  if (error) return <PageContainer className="store-page order-page"><ErrorMessage message={error}/><Link className="fc-btn fc-btn-primary" to="/orders">View my orders</Link></PageContainer>
  if (!order) return <PageContainer className="store-page order-page"><div className="store-empty"><EmptyState icon="bi-receipt" title="Order not found" message="We could not find this order in your account."/><Link className="fc-btn fc-btn-primary" to="/orders">View my orders</Link></div></PageContainer>
  const address = order.shippingAddress || {}
  const lines = Array.isArray(order.products) ? order.products : []
  return <PageContainer className="store-page order-page"><div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/><Link to="/orders">My orders</Link><i className="bi bi-chevron-right"/>Order details</div>
    <section className="order-success-banner"><span><i className="bi bi-check-lg"/></span><div><small>FRESHCART ORDER CONFIRMATION</small><h1>{state?.justPlaced ? 'Your order has been placed!' : 'Order details'}</h1><p>{order.paymentMethod === 'cash_on_delivery' ? 'Pay with cash when your order arrives.' : order.isPaid ? 'Your online payment was received.' : 'Your online payment is awaiting confirmation.'}</p></div></section>
    <div className="order-detail-layout"><section className="checkout-panel"><div className="order-detail-heading"><div><span className="eyebrow">ORDER NUMBER</span><h2>#{order.number || order.orderId}</h2></div><span className="order-status-pill">{order.isDelivered ? 'Delivered' : 'Processing'}</span></div><p className="order-date">Placed {new Date(order.createdAt).toLocaleString()}</p>
      <h3 className="order-section-heading">Items ordered</h3>{lines.map(item => <div className="checkout-review-item order-line-item" key={item.id}><img src={item.thumbnail || fallbackImage} alt={item.title} onError={e => { e.currentTarget.src = fallbackImage }}/><div><b>{item.title}</b><small>Quantity: {item.quantity} · {money(item.price)} each</small></div><strong>{money(item.lineTotal)}</strong></div>)}
      <h3 className="order-section-heading">Shipping address</h3><address className="order-address"><b>{address.name || 'Delivery address'}</b><br/>{address.details}<br/>{address.city}<br/>{address.phone}</address>
    </section><aside className="checkout-panel order-total-panel"><h2>Payment summary</h2><div className="checkout-summary-lines"><div><span>Subtotal</span><b>{money(order.subtotal)}</b></div><div><span>Shipping</span><b>{order.shipping ? money(order.shipping) : 'Free'}</b></div>{order.tax > 0 && <div><span>Tax</span><b>{money(order.tax)}</b></div>}<div className="checkout-grand-total"><span>Total</span><strong>{money(order.total)}</strong></div></div><div className="order-payment-meta"><span>Payment method</span><b>{order.paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : 'Online Payment'}</b><span>Payment status</span><b>{order.isPaid ? 'Paid' : order.paymentMethod === 'cash_on_delivery' ? 'Pending on delivery' : 'Awaiting confirmation'}</b></div><Link to="/orders" className="fc-btn fc-btn-outline order-back-button"><i className="bi bi-arrow-left"/> Back to orders</Link><Link to="/products" className="order-continue-link">Continue shopping <i className="bi bi-arrow-right"/></Link></aside></div>
  </PageContainer>
}
