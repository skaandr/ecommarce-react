import { useEffect } from 'react'

/** Sets the browser tab title for pages whose name depends on loaded data (product, category, brand, order). */
export default function usePageTitle(title) {
  useEffect(() => { if (title) document.title = `${title} | FreshCart` }, [title])
}
