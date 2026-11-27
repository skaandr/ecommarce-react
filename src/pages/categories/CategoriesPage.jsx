import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageContainer from '../../components/ui/PageContainer.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import CatalogBreadcrumb from '../../components/catalog/CatalogBreadcrumb.jsx'
import { getCategories, getAllProducts } from '../../services/products.js'

const fallbackImage = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='640' height='420'%3E%3Crect width='640' height='420' fill='%23f1f7ed'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%230aad0a' font-family='Arial' font-size='30'%3EFreshCart%3C/text%3E%3C/svg%3E`
export default function CategoriesPage() {
  usePageTitle('Categories')
  const [categories, setCategories] = useState([]), [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true), [error, setError] = useState('')
  useEffect(() => {
    let active = true
    Promise.all([getCategories(), getAllProducts().catch(() => [])]).then(([categoryData, productData]) => {
      if (active) { setCategories(Array.isArray(categoryData) ? categoryData : []); setProducts(productData) }
    }).catch(() => active && setError('We could not load categories. Please try again.')).finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])
  const cards = useMemo(() => categories.map(category => {
    const matching = products.filter(product => product.categoryId === category.id)
    return { slug: category.id, name: category.name, count: matching.length, image: category.image || matching[0]?.thumbnail || fallbackImage }
  }), [categories, products])
  return <PageContainer className="catalog-page">
    <CatalogBreadcrumb current="Categories" />
    <div className="products-page-heading"><div><span className="eyebrow">EXPLORE THE FRESHCART MARKET</span><h1>Shop by category</h1><p>Browse the aisles and find exactly what you need.</p></div><div className="d-flex align-items-center gap-3 flex-wrap"><Link className="text-link" to="/subcategories">View subcategories <i className="bi bi-arrow-right" /></Link><span className="products-total">{loading ? 'Loading…' : `${cards.length} categories`}</span></div></div>
    {error && <ErrorMessage message={error} />}
    {loading ? <div className="catalog-category-grid">{Array.from({ length: 12 }, (_, i) => <div className="catalog-category-card" key={i}><Skeleton height={155} /><div className="catalog-category-copy"><Skeleton height={16} /><Skeleton height={10} /></div></div>)}</div>
      : cards.length ? <div className="catalog-category-grid">{cards.map(card => <Link className="catalog-category-card" to={`/categories/${encodeURIComponent(card.slug)}`} key={card.slug}><div className="catalog-category-image"><img src={card.image} alt={card.name} loading="lazy" onError={e => { e.currentTarget.src = fallbackImage }} /><span><i className="bi bi-arrow-up-right" /></span></div><div className="catalog-category-copy"><h2>{card.name}</h2><p>{card.count ? `${card.count} ${card.count === 1 ? 'product' : 'products'}` : 'Explore this category'}</p></div></Link>)}</div>
      : <div className="listing-empty"><i className="bi bi-grid"/><h3>No categories available</h3><p>Categories will appear here when the catalogue is available.</p></div>}
  </PageContainer>
}
