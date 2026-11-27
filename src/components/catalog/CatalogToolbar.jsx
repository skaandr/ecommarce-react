import { catalogSortOptions } from '../../utils/catalog.js'
export default function CatalogToolbar({ sort, onSort, count, noun = 'products' }) {
  return <div className="listing-toolbar"><span>{count} {noun}</span><label>Sort by <select value={sort} onChange={e => onSort(e.target.value)}>{catalogSortOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label></div>
}
