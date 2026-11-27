import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getAllProducts, getCategories, searchProducts, getProductsByCategory } from '../../services/products.js'
import ProductCard from '../../components/products/ProductCard.jsx'
import PageContainer from '../../components/ui/PageContainer.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'
import ErrorMessage from '../../components/ui/ErrorMessage.jsx'
import { catalogSortOptions, sortProducts } from '../../utils/catalog.js'
const PAGE_SIZE = 12
const validSorts = catalogSortOptions.map(([value]) => value)
export default function ProductsPage() {
  usePageTitle('Shop Products')
  const [params,setParams] = useSearchParams()
  const query = params.get('search') || ''
  const dealsOnly = params.get('deals') === '1' || params.get('sort') === 'discount'
  const [searchInput,setSearchInput] = useState(query)
  const [products,setProducts] = useState([]), [categories,setCategories] = useState([])
  const [loading,setLoading] = useState(true), [error,setError] = useState('')
  const [category,setCategory] = useState(''), [brand,setBrand] = useState('')
  const [minPrice,setMinPrice] = useState(''), [maxPrice,setMaxPrice] = useState('')
  const [rating,setRating] = useState(''), [availability,setAvailability] = useState('all')
  const [sort,setSort] = useState(validSorts.includes(params.get('sort')) ? params.get('sort') : 'default')
  const [page,setPage] = useState(1)
  useEffect(() => { setSearchInput(query); setPage(1) }, [query])
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() !== query) {
        const next = new URLSearchParams(params)
        if (searchInput.trim()) next.set('search',searchInput.trim()); else next.delete('search')
        setParams(next,{replace:true})
      }
    },350)
    return () => clearTimeout(timer)
  },[searchInput]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let active = true
    setLoading(true); setError('')
    const request = query.trim() ? searchProducts(query.trim()) : category ? getProductsByCategory(category) : getAllProducts()
    request.then(data => { if(active) setProducts(data || []) })
      .catch(() => { if(active) {setProducts([]);setError('We could not load products. Please check your connection and try again.')} })
      .finally(() => active && setLoading(false))
    return () => {active=false}
  },[query,category])
  useEffect(() => { let active=true; getCategories().then(data=>active&&setCategories(data||[])).catch(()=>{}); return ()=>{active=false} },[])
  const brands = useMemo(()=>[...new Set(products.map(p=>p.brand).filter(Boolean))].sort(),[products])
  const filtered = useMemo(()=>{
    let result=products.filter(p=>(!category||p.categoryId===category)&&(!brand||p.brand===brand)&&(minPrice===''||Number(p.price)>=Number(minPrice))&&(maxPrice===''||Number(p.price)<=Number(maxPrice))&&(!rating||Number(p.rating||0)>=Number(rating))&&(availability==='all'||(availability==='in'?(p.stock == null || Number(p.stock)>0):(p.stock != null && Number(p.stock)<=0))))
    if(dealsOnly) result=result.filter(p=>Number(p.discountPercentage||0)>0)
    return sortProducts(result,sort)
  },[products,category,brand,minPrice,maxPrice,rating,availability,sort,dealsOnly])
  const totalPages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE))
  useEffect(()=>{ if(page>totalPages) setPage(1) },[page,totalPages])
  const visible=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE)
  function clearFilters(){setCategory('');setBrand('');setMinPrice('');setMaxPrice('');setRating('');setAvailability('all');setSort('default');setSearchInput('');setParams({}, {replace:true});setPage(1)}
  function changeSort(value){setSort(value);setPage(1);const next=new URLSearchParams(params);if(dealsOnly)next.set('deals','1');if(value==='default')next.delete('sort');else next.set('sort',value);setParams(next,{replace:true})}
  return <PageContainer className="products-page">
    <div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/>Shop products</div>
    <div className="products-page-heading"><div><span className="eyebrow">THE FRESHCART MARKET</span><h1>{query?`Search results for “${query}”`:dealsOnly?'Special offers':'All products'}</h1><p>Find your everyday favorites, all in one place.</p></div><span className="products-total">{loading?'Loading…':`${filtered.length} products`}</span></div>
    <form className="listing-search" onSubmit={e=>{e.preventDefault();setParams(searchInput.trim()?{search:searchInput.trim()}: {},{replace:true})}}><i className="bi bi-search"/><input value={searchInput} onChange={e=>setSearchInput(e.target.value)} placeholder="Search products by name…" aria-label="Search products"/>{searchInput&&<button type="button" onClick={()=>{setSearchInput('');setParams({}, {replace:true})}} aria-label="Clear search"><i className="bi bi-x-lg"/></button>}<button className="fc-btn fc-btn-primary" type="submit">Search</button></form>
    <div className="products-layout">
      <aside className="product-filters"><div className="filter-heading"><b>Filters</b><button onClick={clearFilters}>Clear all</button></div>
        <label>Category<select value={category} onChange={e=>{setCategory(e.target.value);setPage(1)}}><option value="">All categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>Brand<select value={brand} onChange={e=>{setBrand(e.target.value);setPage(1)}}><option value="">All brands</option>{brands.map(b=><option key={b}>{b}</option>)}</select></label>
        <div className="filter-group"><b>Price range ($)</b><div className="price-inputs"><input type="number" min="0" placeholder="Min" value={minPrice} onChange={e=>{setMinPrice(e.target.value);setPage(1)}}/><input type="number" min="0" placeholder="Max" value={maxPrice} onChange={e=>{setMaxPrice(e.target.value);setPage(1)}}/></div></div>
        <label>Minimum rating<select value={rating} onChange={e=>{setRating(e.target.value);setPage(1)}}><option value="">Any rating</option><option value="4">4★ and up</option><option value="3">3★ and up</option><option value="2">2★ and up</option></select></label>
        <label>Availability<select value={availability} onChange={e=>{setAvailability(e.target.value);setPage(1)}}><option value="all">All products</option><option value="in">In stock</option><option value="out">Out of stock</option></select></label>
      </aside>
      <section className="listing-results"><div className="listing-toolbar"><span>{query?'Matching products':'Browse our collection'}</span><label>Sort by <select value={sort} onChange={e=>changeSort(e.target.value)}>{catalogSortOptions.map(([v,l])=><option value={v} key={v}>{l}</option>)}</select></label></div>
        {error&&<ErrorMessage message={error}/>}
        {loading?<div className="product-grid">{Array.from({length:8},(_,i)=><div className="product-card" key={i}><Skeleton height={190}/><div className="product-info"><Skeleton height={12}/><Skeleton height={18}/><Skeleton height={14}/></div></div>)}</div>
        :visible.length?<div className="product-grid">{visible.map(p=><ProductCard key={p.id} product={p}/>)}</div>
        :<div className="listing-empty"><i className="bi bi-search"/><h3>No products found</h3><p>Try another search or adjust your filters.</p><button className="fc-btn fc-btn-primary" onClick={clearFilters}>Clear search and filters</button></div>}
        {!loading&&totalPages>1&&<nav className="products-pagination" aria-label="Products pagination"><button disabled={page===1} onClick={()=>{setPage(p=>p-1);window.scrollTo({top:0,behavior:'smooth'})}}>Previous</button><span>Page {page} of {totalPages}</span><button disabled={page===totalPages} onClick={()=>{setPage(p=>p+1);window.scrollTo({top:0,behavior:'smooth'})}}>Next</button></nav>}
      </section>
    </div>
  </PageContainer>
}
