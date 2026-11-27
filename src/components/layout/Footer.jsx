import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { getStorage, setStorage } from '../../utils/storage.js'
export default function Footer() {
  const [email, setEmail] = useState('')
  function subscribe(e) { e.preventDefault(); const saved = getStorage('newsletter', []); const list = Array.isArray(saved) ? saved : []; const normalized = email.trim().toLowerCase(); if (list.includes(normalized)) return toast.info('You are already on the list.'); if (!setStorage('newsletter', [...list, normalized])) return toast.error('Could not save your subscription on this device.'); setEmail(''); toast.success('Thanks for subscribing!') }
  return <footer className="site-footer"><div className="container footer-grid">
    <div><Link to="/" className="brand-mark footer-brand"><span className="brand-icon"><i className="bi bi-basket2-fill" /></span>Fresh<span>Cart</span></Link><p className="footer-copy">Fresh choices, everyday value. Discover quality groceries and everyday essentials delivered to your door.</p><div className="footer-socials"><a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook"><i className="bi bi-facebook" /></a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram"><i className="bi bi-instagram" /></a><a href="https://www.youtube.com/" target="_blank" rel="noreferrer" aria-label="YouTube"><i className="bi bi-youtube" /></a></div></div>
    <div><h6>Shop</h6><Link to="/products">All products</Link><Link to="/categories">Categories</Link><Link to="/brands">Brands</Link><Link to="/products?deals=1">Special offers</Link></div>
    <div><h6>Customer service</h6><Link to="/profile">My account</Link><Link to="/orders">Order tracking</Link><Link to="/cart">Shopping cart</Link></div>
    <div><h6>Get the FreshCart newsletter</h6><p className="footer-copy">Be first to hear about fresh arrivals, seasonal picks and exclusive offers.</p><form className="newsletter-mini" onSubmit={subscribe}><input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" required /><button aria-label="Subscribe"><i className="bi bi-arrow-right" /></button></form><small className="newsletter-note">No spam. Just the good stuff.</small></div>
  </div><div className="container footer-bottom"><span>© {new Date().getFullYear()} FreshCart. All rights reserved.</span><span>Made for fresh everyday living <i className="bi bi-heart-fill" /></span></div></footer>
}
