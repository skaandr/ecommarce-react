import { useState } from 'react'
import { Link } from 'react-router-dom'
import useStoreAction from '../../hooks/useStoreAction.js'
import { money } from '../../utils/format.js'
import Button from '../ui/Button.jsx'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'
const fallbackImage = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='450' viewBox='0 0 600 450'%3E%3Crect width='600' height='450' fill='%23f4f7f1'/%3E%3Ctext x='300' y='225' text-anchor='middle' dominant-baseline='middle' fill='%2378906f' font-family='Arial' font-size='34' font-weight='bold'%3EFreshCart%3C/text%3E%3C/svg%3E`
export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const [imageFailed, setImageFailed] = useState(false)
  const run = useStoreAction()
  if (!product) return null
  const price = Number(product.price || 0), discount = Number(product.discountPercentage || 0)
  const oldPrice = discount > 0 && discount < 100 ? price / (1 - discount / 100) : null
  const wished = isInWishlist(product.id)
  const outOfStock = Number(product.stock ?? 1) <= 0
  const handleAdd = () => run(() => addToCart(product), `${product.title} added to your cart`)
  const toggleWishlist = () => wished ? run(() => removeFromWishlist(product.id), 'Removed from wishlist') : run(() => addToWishlist(product), 'Added to wishlist')
  return <article className="product-card">
    <div className="product-image-wrap">
      {discount > 0 && <span className="product-badge">-{Math.round(discount)}% OFF</span>}
      <button className={`product-wishlist ${wished ? 'is-active' : ''}`} onClick={toggleWishlist} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}><i className={`bi ${wished ? 'bi-heart-fill' : 'bi-heart'}`} /></button>
      <Link to={`/products/${product.id}`} className="product-image-link"><img src={imageFailed ? fallbackImage : (product.thumbnail || product.images?.[0] || fallbackImage)} onError={() => setImageFailed(true)} alt={product.title || 'Product'} loading="lazy" /></Link>
      {outOfStock && <span className="product-stock-overlay">Out of stock</span>}
    </div>
    <div className="product-info"><span className="product-category">{[product.brand, product.category].filter(Boolean).join(' · ') || 'Everyday essentials'}</span>
      <Link to={`/products/${product.id}`} className="product-title">{product.title || 'Untitled product'}</Link>
      <div className="product-rating"><i className="bi bi-star-fill" /> {Number(product.rating || 0).toFixed(1)} <span>({product.stock ?? 'Stock n/a'} available)</span></div>
      <div className="product-buy-row"><div><strong>{money(price)}</strong>{oldPrice && <del>{money(oldPrice)}</del>}</div><Button className="add-small" onClick={handleAdd} disabled={outOfStock} aria-label={`Add ${product.title} to cart`}><i className="bi bi-plus-lg" /></Button></div>
    </div>
  </article>
}
