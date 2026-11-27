import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

/** Runs a cart/wishlist action, sending guests to the login page and toasting API errors. */
export default function useStoreAction() {
  const navigate = useNavigate()
  const location = useLocation()
  return useCallback(async (action, successMessage) => {
    try {
      const result = await action()
      if (result === false) toast.error('This product is currently unavailable.')
      else if (successMessage) toast.success(successMessage)
      return result
    } catch (error) {
      if (error.code === 'AUTH') { toast.info('Please sign in to continue.'); navigate('/login', { state: { from: location } }) }
      else toast.error(error.message || 'Something went wrong. Please try again.')
      return false
    }
  }, [navigate, location])
}
