export default function CatalogPagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return <nav className="products-pagination" aria-label="Catalog pagination"><button disabled={page <= 1} onClick={() => { onChange(page - 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Previous</button><span>Page {page} of {totalPages}</span><button disabled={page >= totalPages} onClick={() => { onChange(page + 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Next</button></nav>
}
