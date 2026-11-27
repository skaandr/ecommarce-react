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
import { getSubcategoryById, getProductsBySubcategory } from '../../services/products.js'
import { sortProducts } from '../../utils/catalog.js'

const PAGE_SIZE = 12
export default function SubcategoryDetailsPage() {
  const { id = '' } = useParams()
  const [subcategory, setSubcategory] = useState(null)
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sort, setSort] = useState('default')
  const [page, setPage] = useState(1)
  usePageTitle(subcategory?.name || 'Subcategory')
  useEffect(() => {
    let active = true
    setLoading(true); setError(''); setPage(1)
    Promise.all([getSubcategoryById(id), getProductsBySubcategory(id)]).then(([taxon, matches]) => {
      if (!active) return
      setSubcategory(taxon); setProducts(matches)
    }).catch(() => active && setError('We could not load this subcategory. Please try again.'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [id])
  const sorted = useMemo(() => sortProducts(products, sort), [products, sort])
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const visible = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const title = subcategory?.name || 'Subcategory'
  return <PageContainer className="catalog-page">
    <CatalogBreadcrumb current={title} parent="Subcategories" parentTo="/subcategories" />
    <div className="products-page-heading"><div><span className="eyebrow">FRESHCART SUBCATEGORY</span><h1>{title}</h1><p>Explore products in the {title.toLowerCase()} collection.</p></div><span className="products-total">{loading ? 'Loading…' : `${products.length} products`}</span></div>
    {error && <ErrorMessage message={error} />}
    <CatalogToolbar sort={sort} onSort={value => { setSort(value); setPage(1) }} count={sorted.length} />
    {loading ? <div className="product-grid">{Array.from({ length: 8 }, (_, i) => <div className="product-card" key={i}><Skeleton height={190}/><div className="product-info"><Skeleton height={12}/><Skeleton height={18}/><Skeleton height={12}/></div></div>)}</div>
      : visible.length ? <div className="product-grid">{visible.map(product => <ProductCard key={product.id} product={product}/>)}</div>
      : !error && <div className="listing-empty"><i className="bi bi-basket"/><h3>No products in this subcategory yet</h3><p>Browse other collections to find your next favorite.</p><Link className="fc-btn fc-btn-primary" to="/subcategories">Browse subcategories</Link></div>}
    {!loading && <CatalogPagination page={page} totalPages={totalPages} onChange={setPage}/>}
  </PageContainer>
}
