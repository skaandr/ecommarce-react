import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../../components/products/ProductCard.jsx'
import PageContainer from '../../components/ui/PageContainer.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import CatalogBreadcrumb from '../../components/catalog/CatalogBreadcrumb.jsx'
import CatalogToolbar from '../../components/catalog/CatalogToolbar.jsx'
import CatalogPagination from '../../components/catalog/CatalogPagination.jsx'
import { getBrandById, getProductsByBrand } from '../../services/products.js'
import { sortProducts } from '../../utils/catalog.js'
const PAGE_SIZE = 12
export default function BrandDetailsPage() {
  const { id = '' } = useParams()
  const brandSlug = decodeURIComponent(id)
  const [products, setProducts] = useState([]), [brandName, setBrandName] = useState(''), [loading, setLoading] = useState(true), [error, setError] = useState(''), [sort, setSort] = useState('default'), [page, setPage] = useState(1)
  useEffect(() => {
    let active = true
    setLoading(true); setError(''); setPage(1)
    Promise.all([getBrandById(brandSlug), getProductsByBrand(brandSlug)]).then(([brand, matches]) => {
      if (!active) return
      setProducts(matches); setBrandName(brand?.name || '')
    }).catch(() => active && setError('We could not load products for this brand. Please try again.')).finally(() => active && setLoading(false))
    return () => { active = false }
  }, [brandSlug])
  usePageTitle(brandName || 'Brand')
  const sorted = useMemo(() => sortProducts(products, sort), [products, sort])
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const visible = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  return <PageContainer className="catalog-page">
    <CatalogBreadcrumb current={brandName || 'Brand'} parent="Brands" parentTo="/brands" />
    <div className="brand-detail-banner"><span className="brand-logo-placeholder">{brandName.slice(0, 2).toUpperCase() || 'FC'}</span><div><span className="eyebrow">FRESHCART BRAND COLLECTION</span><h1>{brandName || 'Brand products'}</h1><p>Explore products from {brandName || 'this brand'}.</p></div></div>
    {error && <ErrorMessage message={error}/>}
    <CatalogToolbar sort={sort} onSort={value => { setSort(value); setPage(1) }} count={products.length}/>
    {loading ? <div className="product-grid">{Array.from({ length: 8 }, (_, i) => <div className="product-card" key={i}><Skeleton height={190}/><div className="product-info"><Skeleton height={12}/><Skeleton height={18}/><Skeleton height={12}/></div></div>)}</div>
      : visible.length ? <div className="product-grid">{visible.map(product => <ProductCard key={product.id} product={product}/>)}</div>
      : !error && <div className="listing-empty"><i className="bi bi-bag-x"/><h3>No products found for this brand</h3><p>There are no products from this brand right now.</p><Link className="fc-btn fc-btn-primary" to="/brands">Browse all brands</Link></div>}
    {!loading && <CatalogPagination page={page} totalPages={totalPages} onChange={setPage}/>}
  </PageContainer>
}
