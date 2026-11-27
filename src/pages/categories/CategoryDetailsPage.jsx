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
import { getCategoryById, getProductsByCategory, getSubcategoriesByCategory } from '../../services/products.js'
import { sortProducts } from '../../utils/catalog.js'
const PAGE_SIZE = 12
export default function CategoryDetailsPage() {
  const { id = '' } = useParams()
  const categorySlug = decodeURIComponent(id)
  const [category, setCategory] = useState(null), [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true), [error, setError] = useState(''), [sort, setSort] = useState('default'), [page, setPage] = useState(1)
  const [subcategories, setSubcategories] = useState([]), [subId, setSubId] = useState('')
  useEffect(() => {
    let active = true
    setLoading(true); setError(''); setPage(1); setSubId(''); setSubcategories([])
    getSubcategoriesByCategory(categorySlug).then(list => active && setSubcategories(list)).catch(() => {})
    Promise.all([getCategoryById(categorySlug), getProductsByCategory(categorySlug)]).then(([found, data]) => {
      if (!active) return
      setCategory(found)
      setProducts(data)
    }).catch(() => active && setError('We could not load this category. Please try again.')).finally(() => active && setLoading(false))
    return () => { active = false }
  }, [categorySlug])
  const sorted = useMemo(() => sortProducts(subId ? products.filter(p => p.subcategoryIds?.includes(subId)) : products, sort), [products, sort, subId])
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const visible = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const title = category?.name || 'Category'
  usePageTitle(title)
  return <PageContainer className="catalog-page">
    <CatalogBreadcrumb current={title} parent="Categories" parentTo="/categories" />
    <div className="products-page-heading"><div><span className="eyebrow">FRESHCART CATEGORY</span><h1>{title}</h1><p>Discover the products in our {title.toLowerCase()} collection.</p></div><span className="products-total">{loading ? 'Loading…' : `${products.length} products`}</span></div>
    {error && <ErrorMessage message={error} />}
    {subcategories.length > 0 && <div className="d-flex flex-wrap gap-2 mb-3"><Link className="fc-btn fc-btn-outline" to="/subcategories">All subcategories <i className="bi bi-arrow-up-right" /></Link><button className={`fc-btn ${!subId ? 'fc-btn-primary' : 'fc-btn-outline'}`} onClick={() => { setSubId(''); setPage(1) }}>All</button>{subcategories.map(s => <button key={s.id} className={`fc-btn ${subId === s.id ? 'fc-btn-primary' : 'fc-btn-outline'}`} onClick={() => { setSubId(s.id); setPage(1) }}>{s.name}</button>)}</div>}
    <CatalogToolbar sort={sort} onSort={value => { setSort(value); setPage(1) }} count={sorted.length} />
    {loading ? <div className="product-grid">{Array.from({ length: 8 }, (_, i) => <div className="product-card" key={i}><Skeleton height={190}/><div className="product-info"><Skeleton height={12}/><Skeleton height={18}/><Skeleton height={12}/></div></div>)}</div>
      : visible.length ? <div className="product-grid">{visible.map(product => <ProductCard key={product.id} product={product}/>)}</div>
      : !error && <div className="listing-empty"><i className="bi bi-basket"/><h3>No products in this category yet</h3><p>Try another category to find your next favorite.</p><Link className="fc-btn fc-btn-primary" to="/categories">Browse categories</Link></div>}
    {!loading && <CatalogPagination page={page} totalPages={totalPages} onChange={setPage}/>}
  </PageContainer>
}
