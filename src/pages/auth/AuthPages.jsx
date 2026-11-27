import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../../context/AuthContext.jsx'
import { forgotPassword, verifyResetCode, resetPassword, changePassword } from '../../services/auth.js'
import usePageTitle from '../../hooks/usePageTitle.js'

function AuthFrame({ eyebrow = 'WELCOME TO FRESHCART', title, subtitle, children, footer }) {
  return <div className="auth-page"><div className="auth-card"><Link to="/" className="brand-mark auth-brand"><span className="brand-icon"><i className="bi bi-basket2-fill" /></span>Fresh<span>Cart</span></Link><div className="auth-heading"><span>{eyebrow}</span><h1>{title}</h1><p>{subtitle}</p></div>{children}{footer && <div className="auth-footer">{footer}</div>}</div></div>
}
function PasswordField({ label = 'Password', value, onChange, placeholder = 'Enter your password', autoComplete = 'current-password' }) {
  const [visible, setVisible] = useState(false)
  return <label className="auth-field">{label}<span className="password-wrap"><input type={visible ? 'text' : 'password'} value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} required minLength={6} /><button type="button" className="password-toggle" onClick={() => setVisible(v => !v)} aria-label={visible ? 'Hide password' : 'Show password'}><i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`} /></button></span></label>
}

export function LoginPage() {
  usePageTitle('Sign In')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth(); const navigate = useNavigate(); const location = useLocation()
  async function submit(e) { e.preventDefault(); setLoading(true); try { await signIn({ email, password }); toast.success('Welcome back!'); navigate(location.state?.from ? `${location.state.from.pathname || '/'}${location.state.from.search || ''}${location.state.from.hash || ''}` : '/', { replace: true }) } catch (error) { toast.error(error.message || 'Unable to sign in. Check your credentials.'); setLoading(false) } }
  return <AuthFrame title="Welcome back" subtitle="Sign in to continue to your FreshCart account." footer={<>New to FreshCart? <Link to="/register">Create an account</Link></>}>
    <form className="auth-form" onSubmit={submit}><label className="auth-field">Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required /></label><PasswordField value={password} onChange={e => setPassword(e.target.value)} /><div className="auth-inline"><span /><Link to="/forgot-password">Forgot password?</Link></div><button className="fc-btn fc-btn-primary auth-submit" disabled={loading}>{loading ? <><span className="spinner-border spinner-border-sm" /> Signing in…</> : <>Sign in <i className="bi bi-arrow-right" /></>}</button></form>
  </AuthFrame>
}

export function RegisterPage() {
  usePageTitle('Create Account')
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()
  const update = e => setForm({ ...form, [e.target.name]: e.target.value })
  async function submit(e) {
    e.preventDefault()
    if (form.password !== form.confirm) return toast.error('Passwords do not match.')
    if (!/^01[0125][0-9]{8}$/.test(form.phone.trim())) return toast.error('Enter a valid Egyptian mobile number (for example 01012345678).')
    setLoading(true)
    try { await register({ name: `${form.firstName.trim()} ${form.lastName.trim()}`, email: form.email, phone: form.phone, password: form.password, rePassword: form.confirm }); toast.success('Account created. You are signed in.'); navigate('/', { replace: true }) }
    catch (error) { toast.error(error.message || 'Could not create your account.'); setLoading(false) }
  }
  return <AuthFrame title="Create an account" subtitle="Join FreshCart for a fresher way to shop." footer={<>Already have an account? <Link to="/login">Sign in</Link></>}><form className="auth-form" onSubmit={submit}><div className="auth-two-col"><label className="auth-field">First name<input name="firstName" value={form.firstName} onChange={update} autoComplete="given-name" required /></label><label className="auth-field">Last name<input name="lastName" value={form.lastName} onChange={update} autoComplete="family-name" required /></label></div><label className="auth-field">Email address<input name="email" type="email" value={form.email} onChange={update} autoComplete="email" required /></label><label className="auth-field">Mobile number<input name="phone" type="tel" value={form.phone} onChange={update} placeholder="01012345678" autoComplete="tel" required /></label><PasswordField label="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 6 characters" autoComplete="new-password" /><PasswordField label="Confirm password" value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="Enter password again" autoComplete="new-password" /><button className="fc-btn fc-btn-primary auth-submit" disabled={loading}>{loading ? 'Creating…' : 'Create account'} <i className="bi bi-arrow-right" /></button></form></AuthFrame>
}

// Three-step reset using the Route API: send code -> verify code -> set new password.
export function ForgotPasswordPage() {
  usePageTitle('Forgot Password')
  const navigate = useNavigate()
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState(''); const [code, setCode] = useState('')
  const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  async function run(action, next, message) {
    setLoading(true)
    try { await action(); if (message) toast.success(message); if (next) setStep(next) } catch (error) { toast.error(error.message || 'Something went wrong. Please try again.') } finally { setLoading(false) }
  }
  function submit(e) {
    e.preventDefault()
    if (step === 'email') return run(() => forgotPassword(email.trim()), 'code', 'A reset code was sent to your email.')
    if (step === 'code') return run(() => verifyResetCode(code.trim()), 'password', 'Code verified.')
    if (password.length < 6) return toast.error('Your new password must contain at least 6 characters.')
    if (password !== confirm) return toast.error('Passwords do not match.')
    return run(async () => { await resetPassword(email.trim(), password); toast.success('Password updated. Please sign in.'); navigate('/login', { replace: true }) })
  }
  const subtitles = { email: 'Enter your email and we’ll send you a reset code.', code: 'Enter the 6-digit code we sent to your email.', password: 'Choose a new password for your account.' }
  return <AuthFrame title={step === 'password' ? 'Reset your password' : 'Forgot password?'} subtitle={subtitles[step]} footer={<>Remembered it? <Link to="/login">Back to sign in</Link></>}><form className="auth-form" onSubmit={submit}>
    {step === 'email' && <label className="auth-field">Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></label>}
    {step === 'code' && <label className="auth-field">Reset code<input value={code} onChange={e => setCode(e.target.value)} inputMode="numeric" placeholder="123456" required /></label>}
    {step === 'password' && <><PasswordField label="New password" value={password} onChange={e => setPassword(e.target.value)} autoComplete="new-password" /><PasswordField label="Confirm new password" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" /></>}
    <button className="fc-btn fc-btn-primary auth-submit" disabled={loading}>{loading ? <><span className="spinner-border spinner-border-sm" /> Please wait…</> : step === 'email' ? <>Send reset code <i className="bi bi-arrow-right" /></> : step === 'code' ? <>Verify code <i className="bi bi-arrow-right" /></> : 'Save new password'}</button>
  </form></AuthFrame>
}

export function ChangePasswordPage() {
  usePageTitle('Change Password')
  const { replaceToken } = useAuth()
  const [current, setCurrent] = useState(''); const [next, setNext] = useState(''); const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  async function submit(e) {
    e.preventDefault()
    if (next.length < 6) return toast.error('Your new password must contain at least 6 characters.')
    if (next !== confirm) return toast.error('New passwords do not match.')
    if (current === next) return toast.error('Choose a password different from your current one.')
    setLoading(true)
    try {
      const result = await changePassword({ currentPassword: current, password: next, rePassword: confirm })
      replaceToken(result?.token) // the API issues a fresh token after a password change
      setCurrent(''); setNext(''); setConfirm('')
      toast.success('Password changed.')
    } catch (error) { toast.error(error.message || 'Could not change your password.') } finally { setLoading(false) }
  }
  return <AuthFrame title="Change password" subtitle="Update the password for your FreshCart account."><form className="auth-form" onSubmit={submit}><PasswordField label="Current password" value={current} onChange={e => setCurrent(e.target.value)} /><PasswordField label="New password" value={next} onChange={e => setNext(e.target.value)} autoComplete="new-password" /><PasswordField label="Confirm new password" value={confirm} onChange={e => setConfirm(e.target.value)} autoComplete="new-password" /><button className="fc-btn fc-btn-primary auth-submit" disabled={loading}>{loading ? 'Updating…' : 'Update password'}</button></form></AuthFrame>
}
