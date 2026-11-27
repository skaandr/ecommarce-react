import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { signin, signup, verifyToken, updateMe } from '../services/auth.js'
import { SESSION_KEY, UNAUTHORIZED_EVENT } from '../services/api.js'
import { getStorage, setStorage, removeStorage } from '../utils/storage.js'
import { idFromToken } from '../utils/format.js'

const AuthContext = createContext(null)
const buildUser = (user = {}, token) => ({ ...user, id: idFromToken(token), firstName: String(user.name || '').split(' ')[0] || '' })

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => { const saved = getStorage(SESSION_KEY, null); return saved?.token ? saved : null })
  const [initializing, setInitializing] = useState(Boolean(session?.token))

  const persist = useCallback(next => { setSession(next); next ? setStorage(SESSION_KEY, next) : removeStorage(SESSION_KEY) }, [])
  const signOut = useCallback(() => { persist(null); setInitializing(false) }, [persist])

  // Validate the saved token against the API once on load.
  useEffect(() => {
    if (!session?.token) { setInitializing(false); return undefined }
    let active = true
    verifyToken().catch(error => { if (active && error.status && error.status < 500) signOut() }).finally(() => active && setInitializing(false))
    return () => { active = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Any later 401 from an authenticated request means the session expired.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, signOut)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, signOut)
  }, [signOut])

  const signIn = useCallback(async ({ email, password }) => {
    const result = await signin({ email: email.trim(), password })
    if (!result?.token) throw new Error(result?.message || 'Unable to sign in.')
    const user = buildUser(result.user, result.token)
    persist({ token: result.token, user })
    return user
  }, [persist])

  const register = useCallback(async ({ name, email, phone, password, rePassword }) => {
    await signup({ name: name.trim(), email: email.trim(), phone: phone.trim(), password, rePassword })
    return signIn({ email, password })
  }, [signIn])

  const replaceToken = useCallback(token => { if (token) setSession(current => { const next = { ...current, token, user: { ...current.user, id: idFromToken(token) || current.user?.id } }; setStorage(SESSION_KEY, next); return next }) }, [])
  const updateProfile = useCallback(async fields => {
    const result = await updateMe(fields)
    setSession(current => { const user = { ...current.user, ...fields, ...(result.user || {}) }; user.firstName = String(user.name || '').split(' ')[0]; const next = { ...current, user }; setStorage(SESSION_KEY, next); return next })
  }, [])

  const value = useMemo(() => ({ user: session?.user || null, token: session?.token || null, isAuthenticated: Boolean(session?.token), initializing, signIn, register, signOut, replaceToken, updateProfile }), [session, initializing, signIn, register, signOut, replaceToken, updateProfile])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
