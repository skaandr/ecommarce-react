import api, { apiV2 } from './api.js'

// Cart (v1), wishlist, addresses and orders. All require the logged-in user's token header.
export const fetchCart = async () => (await api.get('/cart')).data
export const addCartItem = async productId => (await api.post('/cart', { productId })).data
export const setCartItemCount = async (productId, count) => (await api.put(`/cart/${encodeURIComponent(productId)}`, { count })).data
export const removeCartItem = async productId => (await api.delete(`/cart/${encodeURIComponent(productId)}`)).data
export const clearCartRequest = async () => (await api.delete('/cart')).data

export const fetchWishlist = async () => (await api.get('/wishlist')).data
export const addWishlistItem = async productId => (await api.post('/wishlist', { productId })).data
export const removeWishlistItem = async productId => (await api.delete(`/wishlist/${encodeURIComponent(productId)}`)).data

export const fetchAddresses = async () => (await api.get('/addresses')).data.data || []
export const fetchAddressById = async id => (await api.get(`/addresses/${encodeURIComponent(id)}`)).data.data
export const addAddress = async body => (await api.post('/addresses', body)).data
export const removeAddress = async id => (await api.delete(`/addresses/${encodeURIComponent(id)}`)).data

// Cash order: the cart used here is the v1 cart, so v1 order creation is tried first.
// The collection's v2 endpoint is only used if v1 reports "not found" (endpoint missing).
export async function createCashOrder(cartId, shippingAddress) {
  const path = `/orders/${encodeURIComponent(cartId)}`
  try { return (await api.post(path, { shippingAddress })).data }
  catch (error) { if (error.status !== 404) throw error; return (await apiV2.post(path, { shippingAddress })).data }
}
// The checkout-session endpoint exists only under /api/v1 in the Postman collection.
export const createCheckoutSession = async (cartId, shippingAddress, returnUrl) =>
  (await api.post(`/orders/checkout-session/${encodeURIComponent(cartId)}`, { shippingAddress }, { params: { url: returnUrl } })).data
export async function fetchUserOrders(userId) {
  const { data } = await api.get(`/orders/user/${encodeURIComponent(userId)}`)
  return Array.isArray(data) ? data : data?.data || []
}
