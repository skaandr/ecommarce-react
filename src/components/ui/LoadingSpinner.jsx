export default function LoadingSpinner({ label = 'Loading...' }) { return <div className="state-wrap"><span className="spinner-border text-success" role="status" /><span>{label}</span></div> }
