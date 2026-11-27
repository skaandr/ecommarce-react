import usePageTitle from '../../hooks/usePageTitle.js'
import { Link } from 'react-router-dom'
import useStoreAction from '../../hooks/useStoreAction.js'
import LoadingSpinner from '../../components/ui/LoadingSpinner.jsx'
import PageContainer from '../../components/ui/PageContainer.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Button from '../../components/ui/Button.jsx'
import ProductCard from '../../components/products/ProductCard.jsx'
import { useWishlist } from '../../context/WishlistContext.jsx'

export default function WishlistPage() {
  usePageTitle('My Wishlist')
  const { wishlistItems, storeLoading, clearWishlist, moveWishlistToCart, removeFromWishlist } = useWishlist()
  const run = useStoreAction()
  const move = product => run(() => moveWishlistToCart(product), `${product.title} moved to your cart`)
  return <PageContainer className="store-page wishlist-page">
    <div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/><span>Wishlist</span></div>
    <div className="store-page-heading"><div><span className="eyebrow">YOUR SAVED PICKS</span><h1>My Wishlist</h1><p>{wishlistItems.length} saved {wishlistItems.length === 1 ? 'product' : 'products'}</p></div><Link to="/products" className="text-link"><i className="bi bi-arrow-left"/> Continue shopping</Link></div>
    {storeLoading && !wishlistItems.length ? <LoadingSpinner label="Loading your wishlist…"/> : !wishlistItems.length ? <div className="store-empty"><EmptyState icon="bi-heart" title="Your wishlist is empty" message="Save products you love and find them here whenever you return."/><Link to="/products" className="fc-btn fc-btn-primary">Explore products <i className="bi bi-arrow-right"/></Link></div> : <>
      <div className="wishlist-toolbar"><span>Keep your favorites close</span><button className="store-text-button" onClick={() => run(() => clearWishlist(), 'Wishlist cleared')}>Clear wishlist</button></div>
      <div className="wishlist-grid">{wishlistItems.map(product => <div className="wishlist-product" key={product.id}><ProductCard product={product}/><div className="wishlist-product-actions"><Button onClick={() => move(product)} disabled={Number(product.stock ?? 1) <= 0}><i className="bi bi-bag-plus"/> Move to cart</Button><button className="wishlist-remove" onClick={() => run(() => removeFromWishlist(product.id), `${product.title} removed from wishlist`)} aria-label={`Remove ${product.title} from wishlist`}><i className="bi bi-heartbreak"/> Remove</button></div></div>)}</div>
    </>}
  </PageContainer>
}
