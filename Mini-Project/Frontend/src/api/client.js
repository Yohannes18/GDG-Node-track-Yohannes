const DEFAULT_TIMEOUT = 10000

const buildQuery = (params = {}) => {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    search.set(key, value)
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

const parseResponse = async (response) => {
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json()
  }
  const text = await response.text()
  return text ? { message: text } : null
}

const createHttpError = (data, fallback) => {
  const message = data?.message || fallback || 'Request failed'
  const error = new Error(message)
  error.details = data
  return error
}

export const createApiClient = ({ baseUrl }) => {
  const request = async (path, { method = 'GET', body, signal, headers } = {}) => {
    const controller = new AbortController()
    let timedOut = false
    const timeoutId = window.setTimeout(() => {
      timedOut = true
      controller.abort()
    }, DEFAULT_TIMEOUT)
    const mergedSignal = controller.signal

    if (signal) {
      if (signal.aborted) controller.abort()
      else signal.addEventListener('abort', () => controller.abort(), { once: true })
    }

    try {
      const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(headers || {})
        },
        body,
        signal: mergedSignal
      })

      const data = await parseResponse(response)

      if (!response.ok) {
        throw createHttpError(data, `Request failed with status ${response.status}`)
      }

      return data
    } catch (error) {
      if (error.name === 'AbortError') {
        if (timedOut) throw new Error('Request timed out. Please try again.')
        const abortError = new Error('Request cancelled.')
        abortError.isAbort = true
        throw abortError
      }
      throw error
    } finally {
      window.clearTimeout(timeoutId)
    }
  }

  return {
    getProducts: (filters, signal) => request(`/products${buildQuery(filters)}`, { signal }),
    getCart: (signal) => request('/cart', { signal }),
    getOrders: (signal) => request('/orders', { signal }),
    createProduct: (payload) =>
      request('/products', { method: 'POST', body: JSON.stringify(payload) }),
    updateProduct: (productId, payload) =>
      request(`/products/${productId}`, { method: 'PUT', body: JSON.stringify(payload) }),
    deleteProduct: (productId) => request(`/products/${productId}`, { method: 'DELETE' }),
    addToCart: (payload) => request('/cart', { method: 'POST', body: JSON.stringify(payload) }),
    updateCart: (payload) => request('/cart', { method: 'PUT', body: JSON.stringify(payload) }),
    removeFromCart: (productId) => request(`/cart/${productId}`, { method: 'DELETE' }),
    createOrder: (payload) => request('/orders', { method: 'POST', body: JSON.stringify(payload) })
  }
}
