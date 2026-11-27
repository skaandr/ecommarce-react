export default function Button({ children, variant = 'primary', className = '', ...props }) {
  return <button className={`fc-btn fc-btn-${variant} ${className}`} {...props}>{children}</button>
}
