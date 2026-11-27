import { fetchUserOrders } from './store.js'

// Maps a Route API order onto the fields the order pages display.
export function normalizeOrder(o) {
  const lines = (o.cartItems || []).map(line => {
    const p = typeof line.product === 'object' && line.product ? line.product : { _id: line.product }
    const price = Number(line.price) || 0, quantity = Number(line.count) || 1
    return { id: p._id || p.id, title: p.title || 'Product', thumbnail: p.imageCover || '', price, quantity, lineTotal: price * quantity }
  })
  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0)
  const shipping = Number(o.shippingPrice) || 0, tax = Number(o.taxPrice) || 0
  return {
    orderId: o._id || o.id, number: o.id, createdAt: o.createdAt, products: lines, shippingAddress: o.shippingAddress || {},
    subtotal, shipping, tax, total: Number(o.totalOrderPrice) || subtotal + shipping + tax,
    paymentMethod: o.paymentMethodType === 'card' ? 'online_payment' : 'cash_on_delivery',
    isPaid: Boolean(o.isPaid), isDelivered: Boolean(o.isDelivered), orderStatus: o.isDelivered ? 'delivered' : 'processing',
    paymentStatus: o.isPaid ? 'paid' : o.paymentMethodType === 'card' ? 'awaiting_confirmation' : 'pending_on_delivery',
  }
}
export async function loadOrders(userId) {
  if (!userId) throw new Error('Could not identify your account. Please sign in again.')
  const list = (await fetchUserOrders(userId)).map(normalizeOrder)
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}
