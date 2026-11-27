import usePageTitle from '../../hooks/usePageTitle.js'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import PageContainer from '../../components/ui/PageContainer.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { fetchAddresses } from '../../services/store.js'
import { loadOrders } from '../../services/orders.js'
export default function ProfilePage() {
  usePageTitle('My Profile')
  const { user, updateProfile } = useAuth()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ name: '', email: '', phone: '' })
  const [addresses, setAddresses] = useState([]), [orders, setOrders] = useState([]), [saving, setSaving] = useState(false)
  useEffect(() => {
    let active = true
    fetchAddresses().then(list => active && setAddresses(list)).catch(() => {})
    loadOrders(user?.id).then(list => active && setOrders(list)).catch(() => {})
    return () => { active = false }
  }, [user?.id])
  const initials = (user?.name || 'F').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase()
  async function saveProfile(event) {
    event.preventDefault()
    if (!draft.name.trim() || !/^\S+@\S+\.\S+$/.test(draft.email)) return toast.error('Enter your name and a valid email address.')
    if (draft.phone.trim() && !/^01[0125][0-9]{8}$/.test(draft.phone.trim())) return toast.error('Enter a valid Egyptian mobile number (for example 01012345678).')
    setSaving(true)
    try {
      await updateProfile({ name: draft.name.trim(), email: draft.email.trim(), ...(draft.phone.trim() ? { phone: draft.phone.trim() } : {}) })
      setEditing(false); toast.success('Profile updated.')
    } catch (error) { toast.error(error.message || 'Could not update your profile.') } finally { setSaving(false) }
  }
  return <PageContainer className="store-page account-page">
    <div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right"/>My profile</div>
    <div className="store-page-heading"><div><span className="eyebrow">YOUR FRESHCART ACCOUNT</span><h1>My Profile</h1><p>Manage your personal details, addresses, and orders.</p></div></div>
    <div className="profile-layout">
      <section className="profile-card">
        <div className="profile-identity"><div className="profile-avatar">{initials}</div><div><h2>{user?.name || 'FreshCart customer'}</h2><p>{user?.email || 'Email not provided'}</p><span className="profile-account-tag"><i className="bi bi-shield-check"/> Signed-in account</span></div></div>
        <div className="profile-section-heading"><div><h3>Account information</h3><p>Your details are saved with your FreshCart account.</p></div>{!editing && <button className="fc-btn fc-btn-outline profile-edit-button" onClick={() => { setDraft({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' }); setEditing(true) }}><i className="bi bi-pencil"/> Edit profile</button>}</div>
        {editing ? <form className="profile-form" onSubmit={saveProfile}><div className="checkout-form-grid"><label className="checkout-field-wide">Full name<input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} required/></label><label>Email address<input type="email" value={draft.email} onChange={e => setDraft({ ...draft, email: e.target.value })} required/></label><label>Phone number<input value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })}/></label></div><div className="checkout-form-actions"><button className="fc-btn fc-btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button><button type="button" className="checkout-cancel" onClick={() => setEditing(false)}>Cancel</button></div></form> : <div className="profile-info-grid"><div><small>Full name</small><b>{user?.name || 'Not provided'}</b></div><div><small>Email</small><b>{user?.email || 'Not provided'}</b></div><div><small>Phone</small><b>{user?.phone || 'Not provided'}</b></div><div><small>Role</small><b className="text-capitalize">{user?.role || 'user'}</b></div></div>}
      </section>
      <aside className="profile-side-column"><section className="profile-card"><div className="profile-section-heading"><div><h3>Saved addresses</h3><p>Addresses saved to your account.</p></div><Link to="/checkout" className="profile-small-link">Manage</Link></div>{Array.isArray(addresses) && addresses.length ? <div className="profile-address-list">{addresses.slice(0, 3).map(address => <div className="profile-address" key={address._id}><b>{address.name}</b><span>{address.details}, {address.city}</span><small>{address.phone}</small></div>)}</div> : <EmptyState icon="bi-geo-alt" title="No saved addresses" message="Add a shipping address during checkout."/>}</section>
      <section className="profile-card profile-quick-links"><h3>Account shortcuts</h3><Link to="/orders"><i className="bi bi-box-seam"/><span><b>My orders</b><small>{orders.length} {orders.length === 1 ? 'order' : 'orders'}</small></span><i className="bi bi-chevron-right"/></Link><Link to="/wishlist"><i className="bi bi-heart"/><span><b>My wishlist</b><small>View your saved products</small></span><i className="bi bi-chevron-right"/></Link><Link to="/change-password"><i className="bi bi-shield-lock"/><span><b>Change password</b><small>Update your password</small></span><i className="bi bi-chevron-right"/></Link></section></aside>
    </div>
  </PageContainer>
}
