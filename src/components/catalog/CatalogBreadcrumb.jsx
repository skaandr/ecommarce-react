import { Link } from 'react-router-dom'
export default function CatalogBreadcrumb({ current, parent, parentTo }) {
  return <div className="breadcrumb-line"><Link to="/">Home</Link><i className="bi bi-chevron-right" />{parent && <><Link to={parentTo}>{parent}</Link><i className="bi bi-chevron-right" /></>}{current}</div>
}
