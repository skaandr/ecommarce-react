import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { getAllProducts, normalizeProduct } from '../services/products.js'
import * as store from '../services/store.js'

// Cart and wishlist live on the server (Route API); this provider mirrors them for the UI.
const StoreCountsContext = createContext(null)
const MAX_QUANTITY = 99
const money = value => Math.round((Number(value) + Number.EPSILON) * 100) / 100
const authError = () => Object.assign(new Error('Please sign in to continue.'), { code: 'AUTH' })

async function catalogueMap() {
  try { return new Map((await getAllProducts()).map(p => [p.id, p])) } catch { return new Map() }
}

export function StoreCountsProvider({ children }) {
  const { isAuthenticated, token } = useAuth()
  const [cartItems, setCartItems] = useState([])
  const [cartId, setCartId] = useState('')
  const [wishlistItems, setWishlistItems] = useState([])
  const [storeLoading, setStoreLoading] = useState(false)
  const tokenRef = useRef(token)
  tokenRef.current = token

  const refreshCart = useCallback(async () => {
    const requestToken = tokenRef.current
    try {
      const result = await store.fetchCart()
      if (tokenRef.current !== requestToken) return
      const lines = result?.data?.products || []
      const catalogue = await catalogueMap()
      setCartId(result?.cartId || result?.data?._id || '')
      setCartItems(lines.map(line => {
        const raw = line.product
        const base = typeof raw === 'object' ? normalizeProduct(raw) : { id: raw, title: 'Product' }
        const known = catalogue.get(base.id) || {}
        return { ...known, ...base, brand: base.brand || known.brand, category: base.category || known.category, stock: base.stock ?? known.stock, price: Number(line.price) || base.price || known.price, quantity: Number(line.count) || 1 }
      }))
    } catch (error) {
      // An empty cart is reported as 404 by the API.
      if (error.status === 404) { setCartItems([]); setCartId('') } else throw error
    }
  }, [])
  const refreshWishlist = useCallback(async () => {
    const result = await store.fetchWishlist()
    const catalogue = await catalogueMap()
    setWishlistItems((result?.data || []).map(item => (typeof item === 'object' ? { ...(catalogue.get(item._id || item.id) || {}), ...normalizeProduct(item) } : catalogue.get(item))).filter(Boolean))
  }, [])

  useEffect(() => {
    if (!isAuthenticated) { setCartItems([]); setCartId(''); setWishlistItems([]); return }
    setStoreLoading(true)
    Promise.allSettled([refreshCart(), refreshWishlist()]).finally(() => setStoreLoading(false))
  }, [isAuthenticated, token, refreshCart, refreshWishlist])

  const guard = () => { if (!tokenRef.current) throw authError() }
  const lineOf = id => cartItems.find(item => item.id === id)

  const addToCart = useCallback(async (product, quantity = 1) => {
    guard()
    if (!product?.id || Number(product.stock ?? 1) <= 0) return false
    const existing = lineOf(product.id)
    const wanted = Math.min(MAX_QUANTITY, (existing?.quantity || 0) + Math.max(1, Math.floor(Number(quantity) || 1)))
    if (!existing) await store.addCartItem(product.id)
    if (wanted > 1) await store.setCartItemCount(product.id, wanted)
    await refreshCart()
    return true
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItems, refreshCart])
  const updateQuantity = useCallback(async (id, value) => {
    guard()
    const count = Math.min(MAX_QUANTITY, Math.floor(Number(value)))
    if (!Number.isFinite(count) || count < 1) return false
    await store.setCartItemCount(id, count); await refreshCart(); return true
  }, [refreshCart])
  const increaseQuantity = useCallback(id => { const l = lineOf(id); return l ? updateQuantity(id, l.quantity + 1) : false }, [cartItems, updateQuantity]) // eslint-disable-line react-hooks/exhaustive-deps
  const decreaseQuantity = useCallback(id => { const l = lineOf(id); return l && l.quantity > 1 ? updateQuantity(id, l.quantity - 1) : false }, [cartItems, updateQuantity]) // eslint-disable-line react-hooks/exhaustive-deps
  const removeFromCart = useCallback(async id => { guard(); await store.removeCartItem(id); await refreshCart() }, [refreshCart])
  const clearCart = useCallback(async () => { guard(); await store.clearCartRequest().catch(error => { if (error.status !== 404) throw error }); setCartItems([]); setCartId('') }, [])

  const addToWishlist = useCallback(async product => { guard(); if (!product?.id) return false; await store.addWishlistItem(product.id); await refreshWishlist(); return true }, [refreshWishlist])
  const removeFromWishlist = useCallback(async id => { guard(); await store.removeWishlistItem(id); await refreshWishlist() }, [refreshWishlist])
  const isInWishlist = useCallback(id => wishlistItems.some(item => item.id === id), [wishlistItems])
  const clearWishlist = useCallback(async () => { guard(); await Promise.all(wishlistItems.map(item => store.removeWishlistItem(item.id))); await refreshWishlist() }, [wishlistItems, refreshWishlist])
  const moveWishlistToCart = useCallback(async product => {
    if (!product?.id || Number(product.stock ?? 1) <= 0) return false
    await addToCart(product, 1); await removeFromWishlist(product.id); return true
  }, [addToCart, removeFromWishlist])

  const subtotal = money(cartItems.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1), 0))
  const shipping = 0 // The API does not charge shipping.
  const discount = 0
  const total = money(subtotal)
  const cartCount = cartItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0)

  const value = useMemo(() => ({
    cartItems, cartId, wishlistItems, storeLoading, cartCount, wishlistCount: wishlistItems.length, subtotal, shipping, discount, total,
    addToCart, removeFromCart, increaseQuantity, decreaseQuantity, updateQuantity, clearCart, refreshCart,
    addToWishlist, removeFromWishlist, isInWishlist, clearWishlist, moveWishlistToCart,
  }), [cartItems, cartId, wishlistItems, storeLoading, cartCount, subtotal, total, addToCart, removeFromCart, increaseQuantity, decreaseQuantity, updateQuantity, clearCart, refreshCart, addToWishlist, removeFromWishlist, isInWishlist, clearWishlist, moveWishlistToCart])
  return <StoreCountsContext.Provider value={value}>{children}</StoreCountsContext.Provider>
}
export function useStoreCounts() {
  const context = useContext(StoreCountsContext)
  if (!context) throw new Error('useStoreCounts must be used within StoreCountsProvider')
  return context
}
export function useCart() { return useStoreCounts() }
export function useWishlist() { return useStoreCounts() }
