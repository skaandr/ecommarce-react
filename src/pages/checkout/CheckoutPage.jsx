import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import PageContainer from '../../components/ui/PageContainer.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { addAddress, fetchAddresses, removeAddress, createCashOrder, createCheckoutSession } from '../../services/store.js'
import { money } from '../../utils/format.js'

const fallbackImage = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect width='100%25' height='100%25' fill='%23f3f7ef'/%3E%3Ctext x='50%25' y='52%25' text-anchor='middle' fill='%2378906f' font-family='Arial' font-size='15'%3EFreshCart%3C/text%3E%3C/svg%3E`
const blankAddress = { name: '', phone: '', city: '', details: '', postalCode: '' }
const normalizePhone = value => String(value || '').replace(/[\s().-]/g, '')

function AddressForm({ value, onChange, onSave, onCancel, saving }) {
  const update = event => onChange(current => ({ ...current, [event.target.name]: event.target.value }))
  return <form className="checkout-address-form" onSubmit={onSave}>
    <div className="checkout-form-grid">
      <label>Address name<input name="name" value={value.name} onChange={update} required maxLength="90" placeholder="Home, Work…" /></label>
      <label>Phone number<input name="phone" value={value.phone} onChange={update} autoComplete="tel" required inputMode="tel" placeholder="01000000000" /></label>
      <label>City<input name="city" value={value.city} onChange={update} autoComplete="address-level2" required /></label>
      <label>Postal code<input name="postalCode" value={value.postalCode || ''} onChange={update} autoComplete="postal-code" maxLength="20" placeholder="Optional" /></label>
      <label className="checkout-field-wide">Address details<input name="details" value={value.details} onChange={update} autoComplete="street-address" required placeholder="Street, building, apartment" /></label>
    </div>
    <div className="checkout-form-actions"><button className="fc-btn fc-btn-primary" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save address'}</button>{onCancel && <button className="checkout-cancel" type="button" onClick={onCancel}>Cancel</button>}</div>
  </form>
}

export default function CheckoutPage() {
  usePageTitle('Checkout')
  const navigate = useNavigate()
  const { cartItems, cartId, storeLoading, subtotal, shipping, discount, total, couponCode, refreshCart } = useCart()
  const [addresses, setAddresses] = useState([])
  const [addressesLoading, setAddressesLoading] = useState(true)
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [addressDraft, setAddressDraft] = useState(blankAddress)
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [savingAddress, setSavingAddress] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [submitting, setSubmitting] = useState(false)
  const submitLock = useRef(false)
  const selectedAddress = addresses.find(address => address._id === selectedAddressId)
  const itemCount = cartItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0)

  useEffect(() => {
    let active = true
    fetchAddresses().then(list => { if (!active) return; setAddresses(list); setSelectedAddressId(list[0]?._id || ''); setShowAddressForm(!list.length) })
      .catch(error => { if (active) { toast.error(error.message || 'Could not load your saved addresses.'); setShowAddressForm(true) } })
      .finally(() => active && setAddressesLoading(false))
    return () => { active = false }
  }, [])

  async function saveAddress(event) {
    event.preventDefault()
    const phone = normalizePhone(addressDraft.phone)
    if (!addressDraft.name.trim() || !addressDraft.city.trim() || !addressDraft.details.trim()) return toast.error('Complete all required shipping address fields.')
    if (!/^\+?\d{7,15}$/.test(phone)) return toast.error('Enter a valid phone number (7–15 digits).')
    setSavingAddress(true)
    try {
      const result = await addAddress({ name: addressDraft.name.trim(), details: addressDraft.details.trim(), phone, city: addressDraft.city.trim(), ...(addressDraft.postalCode.trim() ? { postalCode: addressDraft.postalCode.trim() } : {}) })
      const list = Array.isArray(result.data) ? result.data : await fetchAddresses()
      setAddresses(list); setSelectedAddressId(list[list.length - 1]?._id || '')
      setAddressDraft(blankAddress); setShowAddressForm(false); toast.success('Shipping address saved.')
    } catch (error) { toast.error(error.message || 'Could not save the address.') } finally { setSavingAddress(false) }
  }
  async function deleteAddress(id) {
    try {
      await removeAddress(id)
      const next = addresses.filter(address => address._id !== id)
      setAddresses(next)
      if (selectedAddressId === id) setSelectedAddressId(next[0]?._id || '')
      if (!next.length) setShowAddressForm(true)
      toast.info('Address removed.')
    } catch (error) { toast.error(error.message || 'Could not remove the address.') }
  }

  async function submitCheckout(event) {
    event.preventDefault()
    if (submitLock.current || submitting) return
    if (!cartId || !cartItems.length) return toast.error('Your cart is empty.')
    if (!selectedAddress) return toast.error('Please add and select a shipping address.')
    submitLock.current = true; setSubmitting(true)
    const shippingAddress = { details: selectedAddress.details, phone: selectedAddress.phone, city: selectedAddress.city, ...(selectedAddress.postalCode ? { postalCode: selectedAddress.postalCode } : {}) }
    try {
      if (paymentMethod === 'cod') {
        const result = await createCashOrder(cartId, shippingAddress)
        await refreshCart().catch(() => {})
        toast.success('Your order has been placed successfully!')
        navigate(result?.data?._id ? `/orders/${encodeURIComponent(result.data._id)}` : '/orders', { replace: true, state: { justPlaced: true } })
        return
      }
      // Online payment: the API returns a hosted payment session URL to redirect to.
      const result = await createCheckoutSession(cartId, shippingAddress, window.location.origin)
      const url = result?.session?.url || result?.data?.session?.url || result?.data?.url
      if (!url) throw new Error('The payment session could not be created. Please try again.')
      window.location.assign(url)
    } catch (error) {
      toast.error(error.message || 'Unable to create your order.')
      submitLock.current = false; setSubmitting(false)
    }
  }

  if (storeLoading && !cartItems.length) return <PageContainer className="checkout-page store-page"><LoadingSpinner label="Loading your checkout…" /></PageContainer>
  if (!cartItems.length) return <PageContainer className="checkout-page store-page"><div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/><Link to="/cart">Cart</Link><i className="bi bi-chevron-right"/>Checkout</div><div className="store-empty"><EmptyState icon="bi-bag" title="Your cart is empty" message="Add products to your cart before starting checkout."/><Link to="/products" className="fc-btn fc-btn-primary">Explore products <i className="bi bi-arrow-right"/></Link></div></PageContainer>

  return <PageContainer className="checkout-page store-page">
    <div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/><Link to="/cart">Shopping Cart</Link><i className="bi bi-chevron-right"/><span>Checkout</span></div>
    <div className="store-page-heading"><div><span className="eyebrow">ALMOST THERE</span><h1>Checkout</h1><p>Review your order and choose how you would like to pay.</p></div><Link to="/cart" className="text-link"><i className="bi bi-arrow-left"/> Back to cart</Link></div>
    <div className="checkout-steps"><span className="complete"><i className="bi bi-check-circle-fill"/> Cart</span><i className="bi bi-dash"/><span className="active"><i className="bi bi-2-circle-fill"/> Shipping & payment</span><i className="bi bi-dash"/><span><i className="bi bi-3-circle"/> Confirmation</span></div>
    <div className="checkout-layout">
      <div className="checkout-main-column">
        <section className="checkout-panel"><div className="checkout-panel-title"><span className="checkout-step-number">1</span><div><h2>Shipping address</h2><p>Where should we deliver your order?</p></div></div>
          {addressesLoading ? <LoadingSpinner label="Loading addresses…" /> : addresses.length > 0 && <div className="saved-address-list">{addresses.map(address => <article className={`saved-address ${selectedAddressId === address._id ? 'selected' : ''}`} key={address._id}><label className="saved-address-select"><input type="radio" name="shipping-address" checked={selectedAddressId === address._id} onChange={() => setSelectedAddressId(address._id)}/><span><b>{address.name}</b><small>{address.details}, {address.city}{address.postalCode ? ` · ${address.postalCode}` : ''} · {address.phone}</small></span></label><div className="saved-address-actions"><button type="button" onClick={() => deleteAddress(address._id)} aria-label="Delete address"><i className="bi bi-trash3"/></button></div></article>)}</div>}
          {addressesLoading ? null : !showAddressForm ? <button type="button" className="checkout-add-address" onClick={() => { setAddressDraft(blankAddress); setShowAddressForm(true) }}><i className="bi bi-plus-circle"/> Add a new address</button> : <div className="checkout-address-editor"><h3>Add a new address</h3><AddressForm value={addressDraft} onChange={setAddressDraft} onSave={saveAddress} saving={savingAddress} onCancel={addresses.length ? () => { setShowAddressForm(false); setAddressDraft(blankAddress) } : null}/></div>}
        </section>
        <section className="checkout-panel"><div className="checkout-panel-title"><span className="checkout-step-number">2</span><div><h2>Payment method</h2><p>Choose how you would like to pay.</p></div></div>
          <div className="payment-options"><label className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}><input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')}/><span className="payment-option-icon"><i className="bi bi-cash-coin"/></span><span><b>Cash on Delivery</b><small>Pay when your order arrives.</small></span><i className="bi bi-check-circle-fill payment-check"/></label><label className={`payment-option ${paymentMethod === 'online' ? 'selected' : ''}`}><input type="radio" name="payment" value="online" checked={paymentMethod === 'online'} onChange={() => setPaymentMethod('online')}/><span className="payment-option-icon"><i className="bi bi-credit-card"/></span><span><b>Online Payment</b><small>Pay securely by card on the payment page.</small></span><i className="bi bi-check-circle-fill payment-check"/></label></div>
          {paymentMethod === 'online' && <div className="demo-payment-box"><div className="demo-payment-notice"><i className="bi bi-info-circle-fill"/><span><b>Secure card payment</b> — after you place the order you will be redirected to the payment provider to enter your card details. Card details are never handled by this site.</span></div></div>}
        </section>
      </div>
      <aside className="checkout-order-summary"><div className="checkout-panel-title"><span className="checkout-step-number">3</span><div><h2>Order review</h2><p>{itemCount} items in your basket</p></div></div>
        <div className="checkout-review-items">{cartItems.map(item => <div className="checkout-review-item" key={item.id}><img src={item.thumbnail || item.images?.[0] || fallbackImage} alt={item.title} onError={e => { e.currentTarget.src = fallbackImage }}/><div><b>{item.title}</b><small>Qty {item.quantity} × {money(item.price)}</small></div><strong>{money(Number(item.price) * Number(item.quantity))}</strong></div>)}</div>
        <div className="checkout-summary-lines"><div><span>Subtotal</span><b>{money(subtotal)}</b></div><div><span>Shipping</span><b>{shipping === 0 ? 'Free' : money(shipping)}</b></div>{discount > 0 && <div className="summary-discount"><span>Coupon {couponCode ? `(${couponCode})` : ''}</span><b>−{money(discount)}</b></div>}<div className="checkout-grand-total"><span>Total</span><strong>{money(total)}</strong></div></div>
        <button className="fc-btn fc-btn-primary checkout-place-order" type="button" onClick={submitCheckout} disabled={submitting}>{submitting ? <><span className="spinner-border spinner-border-sm"/> {paymentMethod === 'online' ? 'Redirecting to payment…' : 'Placing order…'}</> : <>Place order <i className="bi bi-arrow-right"/></>}</button>
        <p className="checkout-terms"><i className="bi bi-shield-check"/> {paymentMethod === 'online' ? 'You will be redirected to a secure payment page.' : 'Pay in cash when your order is delivered.'}</p>
      </aside>
    </div>
  </PageContainer>
}
