import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import PageContainer from '../../components/ui/PageContainer.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import CatalogBreadcrumb from '../../components/catalog/CatalogBreadcrumb.jsx'
import { getAllProducts, getBrands } from '../../services/products.js'

export default function BrandsPage() {
  usePageTitle('Brands')
  const [brandList, setBrandList] = useState([]), [products, setProducts] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState('')
  useEffect(() => {
    let active = true
    Promise.all([getBrands(), getAllProducts().catch(() => [])]).then(([list, items]) => { if (active) { setBrandList(list); setProducts(items) } })
      .catch(() => active && setError('We could not load brands. Please try again.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [])
  const brands = useMemo(() => {
    return brandList.map(brand => ({ slug: brand.id, name: brand.name, count: products.filter(p => p.brandId === brand.id).length })).sort((a, b) => a.name.localeCompare(b.name))
  }, [brandList, products])
  return <PageContainer className="catalog-page">
    <CatalogBreadcrumb current="Brands" />
    <div className="products-page-heading"><div><span className="eyebrow">MEET THE MAKERS</span><h1>Shop by brand</h1><p>Explore trusted names and discover their products.</p></div><span className="products-total">{loading ? 'Loading…' : `${brands.length} brands`}</span></div>
    {error && <ErrorMessage message={error}/>}
    {loading ? <div className="brand-grid">{Array.from({ length: 12 }, (_, i) => <div className="brand-card" key={i}><Skeleton height={68}/><Skeleton height={13}/></div>)}</div>
      : brands.length ? <div className="brand-grid">{brands.map(brand => <Link to={`/brands/${encodeURIComponent(brand.slug)}`} className="brand-card" key={brand.slug}><span className="brand-logo-placeholder" aria-hidden="true">{brand.name.slice(0, 2).toUpperCase()}</span><div><h2>{brand.name}</h2><p>{brand.count} {brand.count === 1 ? 'product' : 'products'}</p></div><i className="bi bi-arrow-up-right brand-card-arrow"/></Link>)}</div>
      : !error && <div className="listing-empty"><i className="bi bi-award"/><h3>No brands found</h3><p>Brand names will appear here when they are provided by product data.</p></div>}
  </PageContainer>
}
