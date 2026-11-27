import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext.jsx'
import { createReview, deleteReview, getReviews, updateReview } from '../../services/products.js'
import Button from '../ui/Button.jsx'

const reviewOwnerId = review => review?.user?._id || review?.user?.id || review?.user
export default function ReviewsSection({ productId }) {
  const { user, isAuthenticated } = useAuth()
  const [reviews, setReviews] = useState([]), [loading, setLoading] = useState(true), [error, setError] = useState('')
  const [text, setText] = useState(''), [rating, setRating] = useState(5), [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState('')
  const load = useCallback(() => getReviews(productId).then(data => setReviews(Array.isArray(data) ? data : [])).catch(() => setError('Reviews could not be loaded.')).finally(() => setLoading(false)), [productId])
  useEffect(() => { setLoading(true); setError(''); load() }, [load])
  async function submit(e) {
    e.preventDefault()
    if (!text.trim()) return toast.error('Write your review first.')
    setSaving(true)
    try {
      if (editingId) {
        await updateReview(editingId, text.trim(), Number(rating))
        toast.success('Your review was updated.')
      } else {
        await createReview(productId, text.trim(), Number(rating))
        toast.success('Thanks for your review!')
      }
      setText(''); setRating(5); setEditingId(''); await load()
    } catch (err) { toast.error(err.message || 'Could not save your review.') } finally { setSaving(false) }
  }
  function startEdit(review) { setEditingId(review._id); setText(review.review || ''); setRating(Number(review.rating) || 5) }
  async function remove(reviewId) {
    if (!window.confirm('Delete this review?')) return
    try { await deleteReview(reviewId); setReviews(current => current.filter(item => item._id !== reviewId)); toast.success('Review deleted.') }
    catch (err) { toast.error(err.message || 'Could not delete this review.') }
  }
  return <section className="related-products">
    <div className="section-heading"><div><span className="eyebrow">WHAT SHOPPERS SAY</span><h2>Reviews ({reviews.length})</h2></div></div>
    {isAuthenticated ? <form onSubmit={submit} className="mb-4 d-grid gap-2" style={{ maxWidth: 560 }}>
      <textarea className="form-control" rows="3" value={text} onChange={e => setText(e.target.value)} placeholder={editingId ? 'Update your review…' : 'Share your experience with this product…'} maxLength={500} />
      <div className="d-flex gap-2 align-items-center"><select className="form-select" style={{ width: 130 }} value={rating} onChange={e => setRating(e.target.value)} aria-label="Rating">{[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}</select><Button type="submit" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Update review' : 'Post review'}</Button>{editingId && <button type="button" className="btn btn-light" onClick={() => { setEditingId(''); setText(''); setRating(5) }}>Cancel</button>}</div>
    </form> : <p className="mb-4"><Link to="/login" className="text-link">Sign in</Link> to write a review.</p>}
    {loading ? <div className="state-wrap"><span className="spinner-border spinner-border-sm text-success" /> Loading reviews…</div> : error ? <div className="alert alert-danger">{error}</div> : !reviews.length ? <p className="text-muted">No reviews yet. Be the first to review this product.</p> :
      <div className="d-grid gap-3">{reviews.map(r => {
        const isOwner = isAuthenticated && String(reviewOwnerId(r)) === String(user?.id || user?._id)
        return <article key={r._id} className="p-3 border rounded-3 bg-white"><div className="d-flex justify-content-between gap-3"><b>{r.user?.name || 'Customer'}</b><span style={{ color: '#f5a623', whiteSpace: 'nowrap' }}>{'★'.repeat(Math.max(0, Math.min(5, Math.round(r.rating || 0))))}</span></div><p className="mb-1 mt-2">{r.review}</p><div className="d-flex justify-content-between align-items-center flex-wrap gap-2">{r.createdAt && <small className="text-muted">{new Date(r.createdAt).toLocaleDateString()}</small>}{isOwner && <div className="d-flex gap-2"><button type="button" className="btn btn-sm btn-outline-success" onClick={() => startEdit(r)}>Edit</button><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => remove(r._id)}>Delete</button></div>}</div></article>
      })}</div>}
  </section>
}
