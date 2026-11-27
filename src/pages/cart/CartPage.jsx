import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageContainer from '../../components/ui/PageContainer.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { useCart } from '../../context/CartContext.jsx'
import useStoreAction from '../../hooks/useStoreAction.js'
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx'
import { money } from '../../utils/format.js'
import usePageTitle from '../../hooks/usePageTitle.js'

const fallbackImage = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect width='100%25' height='100%25' fill='%23f3f7ef'/%3E%3Ctext x='50%25' y='52%25' text-anchor='middle' fill='%2378906f' font-family='Arial' font-size='15'%3EFreshCart%3C/text%3E%3C/svg%3E`

function QuantityInput({ item, onCommit }) {
  const [draft, setDraft] = useState(String(item.quantity))
  useEffect(() => { setDraft(String(item.quantity)) }, [item.quantity])
  const cap = Math.max(1, Math.min(99, Number(item.stock) > 0 ? Number(item.stock) : 99))
  function commit() {
    const next = Math.floor(Number(draft))
    if (!draft || !Number.isFinite(next) || next < 1) return setDraft(String(item.quantity)) // empty/invalid: restore
    const final = Math.min(cap, next)
    setDraft(String(final)); onCommit(item.id, final)
  }
  return <input aria-label={`Quantity for ${item.title}`} type="number" min="1" max={cap} value={draft} onChange={e => setDraft(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit() } }}/>
}

export default function CartPage() {
  usePageTitle('Shopping Cart')
  const { cartItems, storeLoading, removeFromCart, increaseQuantity, decreaseQuantity, updateQuantity, clearCart, subtotal, shipping, total } = useCart()
  const run = useStoreAction()
  const remove = (id, title) => run(() => removeFromCart(id), `${title} removed from cart`)

  return <PageContainer className="store-page cart-page">
    <div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/><span>Shopping Cart</span></div>
    <div className="store-page-heading"><div><span className="eyebrow">YOUR FRESHCART BASKET</span><h1>Shopping Cart</h1><p>{cartItems.length} {cartItems.length === 1 ? 'product' : 'products'} · {cartItems.reduce((n, item) => n + Number(item.quantity || 1), 0)} items</p></div><Link to="/products" className="text-link"><i className="bi bi-arrow-left"/> Continue shopping</Link></div>
    {storeLoading && !cartItems.length ? <LoadingSpinner label="Loading your cart…"/> : !cartItems.length ? <div className="store-empty"><EmptyState icon="bi-basket2" title="Your cart is waiting to be filled" message="Explore fresh picks and add something you love."/><Link to="/products" className="fc-btn fc-btn-primary">Start shopping <i className="bi bi-arrow-right"/></Link></div> : <div className="cart-layout">
      <section className="cart-items-panel"><div className="cart-panel-heading"><b>Cart items</b><button className="store-text-button" onClick={() => run(() => clearCart(), 'Cart cleared')}>Clear cart</button></div>
        {cartItems.map(item => <article className="cart-item" key={item.id}>
          <Link to={`/products/${item.id}`} className="cart-item-image"><img src={item.thumbnail || item.images?.[0] || fallbackImage} onError={e => { e.currentTarget.src = fallbackImage }} alt={item.title}/></Link>
          <div className="cart-item-main"><span>{item.brand || item.category || 'FreshCart pick'}</span><Link to={`/products/${item.id}`} className="cart-item-title">{item.title}</Link><small>{Number(item.stock) > 0 ? `${item.stock} available` : 'Stock information unavailable'}</small>
            <div className="cart-mobile-price">{money(item.price)}</div>
            <div className="cart-item-controls"><div className="quantity-control"><button onClick={() => run(() => decreaseQuantity(item.id))} aria-label="Decrease quantity">−</button><QuantityInput item={item} onCommit={(id, n) => run(() => updateQuantity(id, n))}/><button onClick={() => run(() => increaseQuantity(item.id))} disabled={Number(item.stock) > 0 && item.quantity >= item.stock} aria-label="Increase quantity">+</button></div><button className="store-remove-button" onClick={() => remove(item.id, item.title)}><i className="bi bi-trash3"/> Remove</button></div>
          </div>
          <div className="cart-item-unit">{money(item.price)}<small>each</small></div><strong className="cart-item-total">{money(Number(item.price) * Number(item.quantity || 1))}</strong>
        </article>)}
      </section>
      <aside className="cart-summary"><h2>Order Summary</h2><div className="summary-line"><span>Subtotal</span><b>{money(subtotal)}</b></div><div className="summary-line"><span>Shipping</span><b>{shipping === 0 ? 'Free' : money(shipping)}</b></div><p className="shipping-hint">Free shipping on every order.</p>
        <div className="summary-total" style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}><span>Total</span><strong>{money(total)}</strong></div><Link to="/checkout" className="fc-btn fc-btn-primary checkout-button">Proceed to Checkout <i className="bi bi-arrow-right"/></Link><div className="secure-note"><i className="bi bi-shield-check"/> Secure checkout experience</div>
      </aside>
    </div>}
  </PageContainer>
}
