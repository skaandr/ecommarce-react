export function slugify(value = '') {
  return String(value).toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function getCategorySlug(category) {
  return typeof category === 'string' ? category : category?.slug || slugify(category?.name || '')
}

export function getCategoryName(category) {
  return typeof category === 'string' ? category : category?.name || category?.slug || 'Category'
}

export function sortProducts(products, sort) {
  const result = [...products]
  switch (sort) {
    case 'price-asc': return result.sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
    case 'price-desc': return result.sort((a, b) => Number(b.price || 0) - Number(a.price || 0))
    case 'name-asc': return result.sort((a, b) => (a.title || '').localeCompare(b.title || ''))
    case 'name-desc': return result.sort((a, b) => (b.title || '').localeCompare(a.title || ''))
    case 'rating': return result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    case 'newest': return result.sort((a, b) => (Date.parse(b.meta?.createdAt) || 0) - (Date.parse(a.meta?.createdAt) || 0))
    default: return result
  }
}

export const catalogSortOptions = [
  ['default', 'Recommended'], ['price-asc', 'Price: Low to High'], ['price-desc', 'Price: High to Low'],
  ['name-asc', 'Name: A to Z'], ['name-desc', 'Name: Z to A'], ['rating', 'Rating: High to Low'], ['newest', 'Newest first'],
]
