import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProductById, getProductsByCategory } from '../../services/products.js'
import { useCart } from '../../context/CartContext.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'
import ProductCard from '../../components/products/ProductCard.jsx'
import PageContainer from '../../components/ui/PageContainer.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Button from '../../components/ui/Button.jsx'
import ReviewsSection from '../../components/products/ReviewsSection.jsx'
import useStoreAction from '../../hooks/useStoreAction.js'
import { money } from '../../utils/format.js'

const fallbackImage = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='700' height='600' viewBox='0 0 700 600'%3E%3Crect width='700' height='600' fill='%23f4f7f1'/%3E%3Ctext x='350' y='300' text-anchor='middle' dominant-baseline='middle' fill='%2378906f' font-family='Arial' font-size='38' font-weight='bold'%3EFreshCart%3C/text%3E%3C/svg%3E`
export default function ProductDetailsPage() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [imageIndex, setImageIndex] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageErrors, setImageErrors] = useState({})
  usePageTitle(product?.title || 'Product Details')
  const { addToCart } = useCart()
  const run = useStoreAction()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  useEffect(() => {
    let active = true
    setLoading(true); setError(''); setProduct(null); setRelated([]); setImageIndex(0); setQuantity(1); setImageErrors({})
    getProductById(id).then(p => {
      if (!active) return
      if (!p) throw new Error('not found')
      setProduct(p)
      getProductsByCategory(p.categoryId).then(data => {
        if (active) setRelated(data.filter(item => item.id !== p.id).slice(0, 4))
      }).catch(() => { if (active) setRelated([]) })
    }).catch(() => active && setError('This product could not be found right now. Please try again.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [id])
  if (loading) return <PageContainer><div className="details-skeleton"><Skeleton height={440}/><div><Skeleton height={30}/><Skeleton height={18}/><Skeleton height={120}/></div></div></PageContainer>
  if (error || !product) return <PageContainer><ErrorMessage message={error || 'Product not found'} /><Link className="fc-btn fc-btn-primary" to="/products">Back to products</Link></PageContainer>
  const images = product.images?.length ? product.images : [product.thumbnail].filter(Boolean)
  const selectedImage = images[imageIndex] || fallbackImage
  const wished = isInWishlist(product.id)
  const outOfStock = Number(product.stock ?? 1) <= 0
  const handleAddToCart = () => run(() => addToCart(product, quantity), `${quantity} × ${product.title} added to your cart`)
  const toggleWishlist = () => wished ? run(() => removeFromWishlist(product.id), 'Removed from wishlist') : run(() => addToWishlist(product), 'Added to wishlist')
  return <PageContainer className="product-details-page">
    <div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/><Link to="/products">Products</Link><i className="bi bi-chevron-right"/><span>{product.title}</span></div>
    <div className="product-details">
      <div className="product-gallery"><div className="product-main-image"><img src={imageErrors[imageIndex] ? fallbackImage : selectedImage} onError={()=>setImageErrors(v=>({...v,[imageIndex]:true}))} alt={product.title}/>{Number(product.discountPercentage)>0&&<span className="product-badge">-{Math.round(product.discountPercentage)}% OFF</span>}</div>
        {images.length>1&&<div className="product-thumbnails">{images.map((src,i)=><button key={`${src}-${i}`} className={imageIndex===i?'active':''} onClick={()=>setImageIndex(i)}><img src={imageErrors[i]?fallbackImage:src} onError={()=>setImageErrors(v=>({...v,[i]:true}))} alt={`${product.title} view ${i+1}`}/></button>)}</div>}
      </div>
      <div className="product-detail-copy"><span className="eyebrow">{product.category || 'FRESHCART PICK'}</span><h1>{product.title}</h1><div className="detail-rating"><i className="bi bi-star-fill"/> {Number(product.rating||0).toFixed(1)} <span>· {product.brand || 'FreshCart selection'}{product.ratingsCount ? ` · ${product.ratingsCount} reviews` : ''}</span></div>
        <p className="detail-description">{product.description || 'A great choice for your everyday needs.'}</p>
        <div className="detail-price"><strong>{money(product.price)}</strong>{Number(product.discountPercentage)>0&&Number(product.discountPercentage)<100&&<><del>{money(product.price/(1-product.discountPercentage/100))}</del><span>{Number(product.discountPercentage).toFixed(0)}% off</span></>}</div>
        <p className={`detail-stock ${outOfStock?'out':''}`}><i className={`bi ${outOfStock?'bi-x-circle':'bi-check-circle-fill'}`}/>{outOfStock?'Currently out of stock':`${product.stock ?? 'Limited'} available`}</p>
        <div className="detail-actions"><div className="quantity-control"><button onClick={()=>setQuantity(q=>Math.max(1,q-1))} aria-label="Decrease quantity">−</button><span>{quantity}</span><button onClick={()=>setQuantity(q=>Math.min(Number(product.stock||99),q+1))} aria-label="Increase quantity" disabled={quantity>=Number(product.stock||99)}>+</button></div><Button onClick={handleAddToCart} disabled={outOfStock}><i className="bi bi-bag-plus"/> Add to Cart</Button><button className={`detail-wishlist ${wished?'active':''}`} onClick={toggleWishlist} aria-label="Toggle wishlist"><i className={`bi ${wished?'bi-heart-fill':'bi-heart'}`}/></button></div>
        <div className="detail-meta"><div><span>Brand</span><b>{product.brand || 'Not specified'}</b></div><div><span>Category</span><b>{product.category || 'Not specified'}</b></div><div><span>Availability</span><b>{outOfStock?'Out of stock':'In stock'}</b></div><div><span>Sold</span><b>{product.sold ?? 'N/A'}</b></div></div>
      </div>
    </div>
    <ReviewsSection productId={product.id}/>
    {related.length>0&&<section className="related-products"><div className="section-heading"><div><span className="eyebrow">YOU MAY ALSO LIKE</span><h2>Related products</h2></div><Link to="/products" className="text-link">View all <i className="bi bi-arrow-right"/></Link></div><div className="product-grid">{related.map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
  </PageContainer>
}
