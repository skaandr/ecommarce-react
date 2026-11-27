import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageContainer from '../../components/ui/PageContainer.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import CatalogBreadcrumb from '../../components/catalog/CatalogBreadcrumb.jsx'
import { getSubcategories } from '../../services/products.js'

export default function SubcategoriesPage() {
  usePageTitle('Subcategories')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    getSubcategories().then(data => active && setItems(data || []))
      .catch(() => active && setError('We could not load subcategories. Please try again.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])
  return <PageContainer className="catalog-page">
    <CatalogBreadcrumb current="Subcategories" parent="Categories" parentTo="/categories" />
    <div className="products-page-heading"><div><span className="eyebrow">EXPLORE FRESHCART</span><h1>All subcategories</h1><p>Find exactly what you are looking for.</p></div><span className="products-total">{loading ? 'Loading…' : `${items.length} subcategories`}</span></div>
    {error && <ErrorMessage message={error} />}
    {loading ? <div className="catalog-category-grid">{Array.from({ length: 8 }, (_, i) => <div className="catalog-category-card" key={i}><Skeleton height={150} /><Skeleton height={18} /></div>)}</div> : items.length ? <div className="catalog-category-grid">{items.map(item => <Link className="catalog-category-card" to={`/subcategories/${encodeURIComponent(item.id)}`} key={item.id}><div className="catalog-category-image">{item.image ? <img src={item.image} alt={item.name} loading="lazy" /> : <span><i className="bi bi-grid-3x3-gap" /></span>}</div><div className="catalog-category-copy"><h2>{item.name}</h2><p>Explore products <i className="bi bi-arrow-right" /></p></div></Link>)}</div> : !error && <div className="listing-empty"><i className="bi bi-grid"/><h3>No subcategories found</h3><p>Try again later.</p></div>}
  </PageContainer>
}
