import axios from 'axios'
import { getStorage } from '../utils/storage.js'

export const SESSION_KEY = 'auth-session'
export const UNAUTHORIZED_EVENT = 'freshcart:unauthorized'
// Endpoints where a 401 means "wrong credentials/password", not "session expired".
const NO_SESSION_EXPIRY = ['/auth/signin', '/auth/signup', '/users/changeMyPassword', '/auth/forgotPasswords', '/auth/verifyResetCode', '/auth/resetPassword']

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'https://ecommerce.routemisr.com/api/v1'
const api = axios.create({ baseURL: apiBaseUrl, timeout: 20000, headers: { 'Content-Type': 'application/json' } })
// The Route API exposes the newer order-creation endpoints under /api/v2.
const apiV2 = axios.create({ baseURL: apiBaseUrl.replace(/\/api\/v1\/?$/, '/api/v2'), timeout: 20000, headers: { 'Content-Type': 'application/json' } })

// The Route API reads the JWT from a custom `token` header. It is always the token
// returned by the user's own login, never a hardcoded one.
function attachInterceptors(client) {
  client.interceptors.request.use(config => {
    const token = getStorage(SESSION_KEY, null)?.token
    if (token) config.headers.token = token
    return config
  })
  client.interceptors.response.use(
    response => response,
    error => {
    const data = error.response?.data
    const message = data?.message || data?.errors?.msg || (typeof data === 'string' ? '' : '') || (error.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : error.response ? 'Request failed' : 'Network error. Please check your connection.')
    const status = error.response?.status
    if (status === 401 && error.config?.headers?.token && !NO_SESSION_EXPIRY.some(path => error.config.url?.startsWith(path))) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    const wrapped = new Error(message)
    wrapped.status = status
    return Promise.reject(wrapped)
    }
  )
}
attachInterceptors(api)
attachInterceptors(apiV2)

export { apiV2 }
export default api
