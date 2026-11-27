import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { getStorage, setStorage } from '../utils/storage.js'
import { getAllProducts, getBrands, getCategories } from '../services/products.js'
import { money } from '../utils/format.js'
import ProductCard from '../components/products/ProductCard.jsx'
import SectionTitle from '../components/ui/SectionTitle.jsx'
import PageContainer from '../components/ui/PageContainer.jsx'
import Skeleton from '../components/ui/Skeleton.jsx'
import ErrorMessage from '../components/ui/ErrorMessage.jsx'
import usePageTitle from '../hooks/usePageTitle.js'

const categoryIcons = ['bi-apple','bi-egg-fried','bi-cup-straw','bi-basket','bi-flower1','bi-house','bi-gift','bi-stars']
function ProductGrid({ products, loading, count = 4 }) {
  if (loading) return <div className="product-grid">{Array.from({ length: count }, (_, i) => <div className="product-card product-skeleton" key={i}><Skeleton height={190} /><div className="product-info"><Skeleton height={10} /><Skeleton height={17} /><Skeleton height={13} /></div></div>)}</div>
  if (!products.length) return <div className="home-empty"><i className="bi bi-basket" /><p>Fresh picks are on their way. Please check back soon.</p></div>
  return <div className="product-grid">{products.map(product => <ProductCard key={product.id} product={product} />)}</div>
}
export default function HomePage() {
  usePageTitle('Freshness Delivered')
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categoryError, setCategoryError] = useState(false)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  useEffect(() => {
    let active = true
    Promise.allSettled([getAllProducts(), getCategories(), getBrands()]).then(results => {
      if (!active) return
      const [productResult, categoryResult, brandResult] = results
      if (brandResult.status === 'fulfilled') setBrands((brandResult.value || []).slice(0, 8))
      if (productResult.status === 'fulfilled') setProducts(productResult.value || [])
      else setError('We could not load products right now. Please refresh to try again.')
      if (categoryResult.status === 'fulfilled') setCategories((categoryResult.value || []).slice(0, 8))
      else setCategoryError(true)
    }).finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])
  function subscribeNewsletter(event) {
    event.preventDefault()
    const email = newsletterEmail.trim().toLowerCase()
    const saved = getStorage('newsletter', [])
    const subscribers = Array.isArray(saved) ? saved : []
    if (subscribers.includes(email)) return toast.info('You are already on the list.')
    if (!setStorage('newsletter', [...subscribers, email])) return toast.error('Could not save your subscription on this device.')
    setNewsletterEmail('')
    toast.success('Thanks for subscribing!')
  }
  const inStock = products.filter(p => Number(p.stock ?? 1) > 0)
  const featured = [...inStock].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0)).slice(0, 8)
  const newArrivals = [...inStock].sort((a, b) => (Date.parse(b.meta?.createdAt) || 0) - (Date.parse(a.meta?.createdAt) || 0)).slice(0, 4)
  const deal = [...inStock].sort((a, b) => Number(b.discountPercentage || 0) - Number(a.discountPercentage || 0))[0]
  const featuredBrands = brands
  return <PageContainer className="home-page">
    <section className="hero-banner">
      <div className="hero-content"><span className="hero-kicker"><i className="bi bi-stars" /> FRESHNESS, DELIVERED</span><h1>Good food.<br/><em>Good mood.</em></h1><p>Everything you love, fresh from the market and delivered right to your door.</p><div className="hero-buttons"><Link className="fc-btn fc-btn-primary hero-cta" to="/products">Shop now <i className="bi bi-arrow-right" /></Link><Link className="hero-secondary-link" to="/categories">Explore categories</Link></div><div className="hero-note"><i className="bi bi-check-circle-fill" /> Fresh picks, every day</div></div>
      <div className="hero-art"><div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" /><div className="hero-produce">🥑</div><div className="floating-produce produce-one">🍋</div><div className="floating-produce produce-two">🥬</div><div className="floating-produce produce-three">🍊</div><div className="hero-fresh-tag"><i className="bi bi-leaf-fill" /><span><b>100%</b><small>Fresh picks</small></span></div></div>
      <div className="hero-pagination"><b /> <span /> <span /></div>
    </section>

    <section className="category-section"><SectionTitle eyebrow="EXPLORE THE AISLES" title="Shop by category" description="Find the good stuff for your everyday." action={<Link to="/categories" className="text-link">View all <i className="bi bi-arrow-right" /></Link>} />
      <div className="category-grid">{categoryError ? <div style={{ gridColumn: '1 / -1' }}><ErrorMessage message="We could not load categories. Please refresh to try again." /></div> : loading ? Array.from({ length: 8 }, (_, i) => <div className="category-tile" key={i}><Skeleton height={64} /></div>) : categories.map((category, i) => { const name = category.name; return <Link to={`/categories/${encodeURIComponent(category.id)}`} className="category-tile" key={category.id}><span className={`category-icon category-color-${i%6}`}><i className={`bi ${categoryIcons[i%categoryIcons.length]}`} /></span><b>{name}</b><small>Explore now <i className="bi bi-arrow-up-right" /></small></Link> })}</div>
    </section>

    <section className="home-brands-section"><SectionTitle eyebrow="BRANDS WE LOVE" title="Shop your favorite brands" description="Discover more from the names already in your basket." action={<Link to="/brands" className="text-link">View all brands <i className="bi bi-arrow-right" /></Link>} />
      <div className="home-brand-list">{featuredBrands.map(brand => <Link to={`/brands/${encodeURIComponent(brand.id)}`} className="home-brand-chip" key={brand.id}><span>{brand.name.slice(0, 2).toUpperCase()}</span><b>{brand.name}</b><i className="bi bi-arrow-up-right" /></Link>)}{!featuredBrands.length && <Link to="/brands" className="text-link">Explore all brands <i className="bi bi-arrow-right" /></Link>}</div>
    </section>

    <section className="deal-of-day"><div className="deal-copy"><span className="eyebrow">TODAY’S FRESH FIND</span><h2>Deal of the day</h2><p>A little something special for your everyday basket. Discover a great pick while it lasts.</p><Link to={deal ? `/products/${deal.id}` : '/products'} className="fc-btn fc-btn-primary">Shop the deal <i className="bi bi-arrow-right" /></Link><div className="deal-countdown-note"><i className="bi bi-lightning-charge-fill" /> Limited-time picks, refreshed regularly</div></div>{deal && !loading ? <Link to={`/products/${deal.id}`} className="deal-product"><span className="deal-discount">-{Math.round(deal.discountPercentage || 0)}% OFF</span><img src={deal.thumbnail} alt={deal.title} loading="lazy"/><div><b>{deal.title}</b><strong>{money(deal.price)}</strong></div></Link> : <div className="deal-product deal-placeholder"><span>🥝</span><b>Fresh deals coming up</b></div>}</section>

    <section className="products-section"><SectionTitle eyebrow="HANDPICKED FOR YOU" title="Popular products" description="Everyday favorites, picked fresh." action={<Link to="/products" className="text-link">Shop all products <i className="bi bi-arrow-right" /></Link>} />{error && <ErrorMessage message={error} />}{!error && loading && <div className="section-loading-note">Finding your fresh picks…</div>}<ProductGrid products={featured} loading={loading} count={8} /></section>

    <section className="promo-row"><div className="promo-card promo-lime"><div><span>WEEKEND SPECIAL</span><h3>Make room<br/>for something fresh.</h3><Link to="/products?deals=1">Explore deals <i className="bi bi-arrow-right" /></Link></div><div className="promo-emoji">🥝</div></div><div className="promo-card promo-peach"><div><span>EVERYDAY ESSENTIALS</span><h3>Your pantry<br/>called. It’s ready.</h3><Link to="/categories">Shop essentials <i className="bi bi-arrow-right" /></Link></div><div className="promo-emoji">🥕</div></div></section>

    <section className="products-section arrivals-section"><SectionTitle eyebrow="JUST LANDED" title="New arrivals" description="Something new for your next basket." action={<Link to="/products?sort=newest" className="text-link">Discover more <i className="bi bi-arrow-right" /></Link>} /><ProductGrid products={newArrivals} loading={loading} count={4} /></section>

    <section className="why-freshcart"><div><span className="why-icon"><i className="bi bi-truck" /></span><b>Delivery made easy</b><p>Your everyday essentials, brought right to your door.</p></div><div><span className="why-icon"><i className="bi bi-patch-check" /></span><b>Quality you can trust</b><p>Thoughtful picks for the people and moments that matter.</p></div><div><span className="why-icon"><i className="bi bi-heart" /></span><b>A little more care</b><p>A smoother, friendlier way to shop for your home.</p></div></section>

    <section className="home-newsletter"><div className="newsletter-art">✉️</div><div><span className="eyebrow">THE FRESHCART LETTER</span><h2>A fresher inbox starts here.</h2><p>Get seasonal inspiration, new arrivals and special offers.</p></div><form className="home-newsletter-form" onSubmit={subscribeNewsletter}><label className="visually-hidden" htmlFor="home-newsletter-email">Email address</label><input id="home-newsletter-email" type="email" value={newsletterEmail} onChange={event => setNewsletterEmail(event.target.value)} placeholder="Your email address" autoComplete="email" required/><button className="fc-btn fc-btn-primary" type="submit">Subscribe <i className="bi bi-arrow-right" /></button></form></section>
  </PageContainer>
}
