import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext.jsx'
import { useStoreCounts } from '../../context/StoreCountsContext.jsx'

export default function Header() {
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, isAuthenticated, signOut } = useAuth()
  const { cartCount, wishlistCount } = useStoreCounts()
  const navigate = useNavigate()
  const location = useLocation()
  const menuRef = useRef(null)
  const onDealsPage = location.pathname === '/products' && new URLSearchParams(location.search).get('deals') === '1'
  useEffect(() => { setMobileOpen(false); setMenuOpen(false) }, [location.pathname, location.search])
  useEffect(() => {
    if (!menuOpen) return undefined
    const close = event => { if (event.type === 'keydown' ? event.key === 'Escape' : !menuRef.current?.contains(event.target)) setMenuOpen(false) }
    document.addEventListener('mousedown', close); document.addEventListener('keydown', close)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', close) }
  }, [menuOpen])
  function submitSearch(e) { e.preventDefault(); const query = search.trim(); if (!query) return; navigate(`/products?search=${encodeURIComponent(query)}`); setMobileOpen(false) }
  function logout() { signOut(); toast.success('You have been signed out.'); navigate('/') }
  return <header className="site-header">
    <div className="top-strip"><div className="container d-flex justify-content-between"><span><i className="bi bi-truck" /> Free shipping on every order</span><span>Fresh picks, fair prices · <Link to="/products">Shop today</Link></span></div></div>
    <div className="container header-main">
      <button className="mobile-menu-toggle" aria-label="Toggle navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(v => !v)}><i className={`bi ${mobileOpen ? 'bi-x-lg' : 'bi-list'}`} /></button>
      <Link to="/" className="brand-mark"><span className="brand-icon"><i className="bi bi-basket2-fill" /></span>Fresh<span>Cart</span></Link>
      <form className="search-box" onSubmit={submitSearch}><i className="bi bi-search" /><input aria-label="Search products" placeholder="Search for products..." value={search} onChange={e => setSearch(e.target.value)} /><button type="submit" aria-label="Submit search"><i className="bi bi-arrow-right" /></button></form>
      <div className="header-actions">
        {isAuthenticated ? <div className="account-menu-wrap" ref={menuRef}><button className="header-action account-trigger" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen}><i className="bi bi-person-circle" /><span>{user?.firstName || user?.name || 'My account'}</span><i className="bi bi-chevron-down account-chevron" /></button>{menuOpen && <div className="account-dropdown"><Link to="/profile"><i className="bi bi-person" /> My profile</Link><Link to="/orders"><i className="bi bi-box-seam" /> My orders</Link><Link to="/wishlist"><i className="bi bi-heart" /> Wishlist</Link><Link to="/change-password"><i className="bi bi-shield-lock" /> Change password</Link><button onClick={logout}><i className="bi bi-box-arrow-right" /> Logout</button></div>}</div> : <Link to="/login" className="header-action"><i className="bi bi-person" /><span>Sign in</span></Link>}
        <Link to="/wishlist" className="header-action count-action"><i className="bi bi-heart" /><span>Wishlist</span><b>{wishlistCount}</b></Link>
        <Link to="/cart" className="header-action count-action"><i className="bi bi-bag" /><span>Cart</span><b>{cartCount}</b></Link>
      </div>
    </div>
    <nav className={`nav-bar ${mobileOpen ? 'nav-open' : ''}`}><div className="container nav-inner"><div className="nav-links"><NavLink to="/">Home</NavLink><NavLink to="/categories">Categories</NavLink><NavLink to="/products" className={({ isActive }) => (isActive && !onDealsPage ? 'active' : undefined)}>Shop</NavLink><NavLink to="/brands">Brands</NavLink><NavLink to="/products?deals=1" className={() => (onDealsPage ? 'active' : undefined)}>Deals</NavLink></div><span className="nav-promise"><i className="bi bi-patch-check-fill" /> Freshness you can trust</span></div></nav>
  </header>
}
