import api from './api.js'

const idOf = v => (v && typeof v === 'object' ? v._id || v.id : v) || ''

// Maps a Route API product onto the shape the existing UI components already consume.
export function normalizeProduct(p) {
  if (!p || typeof p !== 'object') return null
  const price = Number(p.price) || 0
  const after = Number(p.priceAfterDiscount) || 0
  const hasDiscount = after > 0 && after < price
  const images = Array.isArray(p.images) ? p.images : []
  return {
    id: p._id || p.id, title: p.title || 'Untitled product', description: p.description,
    price: hasDiscount ? after : price, discountPercentage: hasDiscount ? (1 - after / price) * 100 : 0,
    thumbnail: p.imageCover || images[0] || '', images: [p.imageCover, ...images].filter(Boolean),
    brand: p.brand?.name, brandId: idOf(p.brand), subcategoryIds: (Array.isArray(p.subcategory) ? p.subcategory : []).map(idOf), category: p.category?.name, categoryId: idOf(p.category),
    rating: Number(p.ratingsAverage) || 0, ratingsCount: p.ratingsQuantity, stock: p.quantity, sold: p.sold,
    meta: { createdAt: p.createdAt },
  }
}
const normalizeTaxon = t => ({ id: t._id || t.id, name: t.name, slug: t.slug, image: t.image })

let allCache = null
async function fetchAllProducts() {
  const first = (await api.get('/products', { params: { limit: 100, page: 1 } })).data
  let list = first.data || []
  const pages = Number(first.metadata?.numberOfPages) || 1
  if (pages > 1) {
    const rest = await Promise.all(Array.from({ length: Math.min(pages, 20) - 1 }, (_, i) => api.get('/products', { params: { limit: 100, page: i + 2 } })))
    rest.forEach(r => { list = list.concat(r.data.data || []) })
  }
  return list.map(normalizeProduct).filter(Boolean)
}
/** All products (cached briefly so Home/Brands/Categories don't refetch the catalogue). */
export function getAllProducts() {
  if (!allCache || Date.now() - allCache.at > 60000) {
    const promise = fetchAllProducts()
    allCache = { at: Date.now(), promise }
    promise.catch(() => { if (allCache?.promise === promise) allCache = null })
  }
  return allCache.promise
}
export async function getProductById(id) {
  const { data } = await api.get(`/products/${encodeURIComponent(id)}`)
  return normalizeProduct(data.data)
}
export const getProductsByCategory = async categoryId => (await getAllProducts()).filter(p => p.categoryId === categoryId)
export const getProductsByBrand = async brandId => (await getAllProducts()).filter(p => p.brandId === brandId)
export async function searchProducts(query) {
  const q = query.trim().toLowerCase()
  return (await getAllProducts()).filter(p => [p.title, p.brand, p.category].some(v => String(v || '').toLowerCase().includes(q)))
}
export async function getCategories() { return ((await api.get('/categories')).data.data || []).map(normalizeTaxon) }
export async function getCategoryById(id) { return normalizeTaxon((await api.get(`/categories/${encodeURIComponent(id)}`)).data.data) }
export async function getSubcategoriesByCategory(categoryId) { return ((await api.get(`/categories/${encodeURIComponent(categoryId)}/subcategories`)).data.data || []).map(normalizeTaxon) }
export async function getSubcategories() { return ((await api.get('/subcategories')).data.data || []).map(normalizeTaxon) }
export async function getSubcategoryById(id) { return normalizeTaxon((await api.get(`/subcategories/${encodeURIComponent(id)}`)).data.data) }
export async function getProductsBySubcategory(subcategoryId) { return (await getAllProducts()).filter(product => product.subcategoryIds?.includes(subcategoryId)) }
export async function getReviews(productId) { return (await api.get(`/products/${encodeURIComponent(productId)}/reviews`)).data.data || [] }
export async function getAllReviews() { return (await api.get('/reviews')).data.data || [] }
export async function createReview(productId, review, rating) { return (await api.post(`/products/${encodeURIComponent(productId)}/reviews`, { review, rating })).data }
export async function getReviewById(reviewId) { return (await api.get(`/reviews/${encodeURIComponent(reviewId)}`)).data.data }
export async function updateReview(reviewId, review, rating) { return (await api.put(`/reviews/${encodeURIComponent(reviewId)}`, { review, rating })).data }
export async function deleteReview(reviewId) { return (await api.delete(`/reviews/${encodeURIComponent(reviewId)}`)).data }
export async function getBrands() { return ((await api.get('/brands')).data.data || []).map(normalizeTaxon) }
export async function getBrandById(id) { return normalizeTaxon((await api.get(`/brands/${encodeURIComponent(id)}`)).data.data) }
