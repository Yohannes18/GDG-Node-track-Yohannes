import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createApiClient } from './api/client'
import './App.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD'
})

const formatDate = (value) => {
  if (!value) return ''
  return new Date(value).toLocaleString()
}

function App() {
  const api = useMemo(() => createApiClient({ baseUrl: API_BASE }), [API_BASE])
  const statusTimer = useRef(null)
  const didInitialLoad = useRef(false)

  const [products, setProducts] = useState([])
  const [cart, setCart] = useState({ items: [] })
  const [orders, setOrders] = useState([])
  const [filters, setFilters] = useState({ category: '', minPrice: '', maxPrice: '' })
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    category: '',
    imageUrl: ''
  })
  const [productEdits, setProductEdits] = useState({})
  const [cartQuantities, setCartQuantities] = useState({})
  const [orderForm, setOrderForm] = useState({ name: '', email: '' })
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState({
    products: false,
    cart: false,
    orders: false,
    mutation: false
  })

  const showStatus = useCallback((type, message) => {
    setStatus({ type, message })
    if (statusTimer.current) window.clearTimeout(statusTimer.current)
    statusTimer.current = window.setTimeout(() => setStatus(null), 4000)
  }, [])

  const handleError = useCallback(
    (error, fallback) => {
      const message = error?.message || fallback || 'Something went wrong.'
      showStatus('error', message)
    },
    [showStatus]
  )

  const loadProducts = useCallback(
    async (signal) => {
      try {
        setLoading((prev) => ({ ...prev, products: true }))
        const data = await api.getProducts(filters, signal)
        setProducts(data?.data || [])
      } catch (error) {
        if (error?.isAbort) return
        handleError(error, 'Unable to load products.')
      } finally {
        setLoading((prev) => ({ ...prev, products: false }))
      }
    },
    [api, filters, handleError]
  )

  const loadCart = useCallback(
    async (signal) => {
      try {
        setLoading((prev) => ({ ...prev, cart: true }))
        const data = await api.getCart(signal)
        setCart(data || { items: [] })
      } catch (error) {
        if (error?.isAbort) return
        handleError(error, 'Unable to load cart.')
      } finally {
        setLoading((prev) => ({ ...prev, cart: false }))
      }
    },
    [api, handleError]
  )

  const loadOrders = useCallback(
    async (signal) => {
      try {
        setLoading((prev) => ({ ...prev, orders: true }))
        const data = await api.getOrders(signal)
        setOrders(Array.isArray(data) ? data : [])
      } catch (error) {
        if (error?.isAbort) return
        handleError(error, 'Unable to load orders.')
      } finally {
        setLoading((prev) => ({ ...prev, orders: false }))
      }
    },
    [api, handleError]
  )

  useEffect(() => {
    if (didInitialLoad.current) return
    didInitialLoad.current = true
    const controller = new AbortController()
    loadProducts(controller.signal)
    loadCart(controller.signal)
    loadOrders(controller.signal)

    return () => {
      controller.abort()
      if (statusTimer.current) window.clearTimeout(statusTimer.current)
    }
  }, [loadProducts, loadCart, loadOrders])

  const cartCount = useMemo(() => {
    return (cart.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0)
  }, [cart.items])

  const inventoryCount = useMemo(() => {
    return products.reduce((sum, product) => sum + Number(product.stock || 0), 0)
  }, [products])

  const orderRevenue = useMemo(() => {
    return orders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)
  }, [orders])

  const handleCreateProduct = async (event) => {
    event.preventDefault()

    const payload = {
      ...newProduct,
      price: Number(newProduct.price),
      stock: Number(newProduct.stock)
    }

    try {
      setLoading((prev) => ({ ...prev, mutation: true }))
      await api.createProduct(payload)
      setNewProduct({ name: '', description: '', price: '', stock: '', category: '', imageUrl: '' })
      showStatus('success', 'Product created successfully.')
      loadProducts()
    } catch (error) {
      handleError(error, 'Unable to create product.')
    } finally {
      setLoading((prev) => ({ ...prev, mutation: false }))
    }
  }

  const handleUpdateProduct = async (productId) => {
    const edits = productEdits[productId]
    if (!edits?.price && !edits?.stock) {
      showStatus('error', 'Enter a price or stock value to update.')
      return
    }

    const payload = {
      ...(edits.price ? { price: Number(edits.price) } : {}),
      ...(edits.stock ? { stock: Number(edits.stock) } : {})
    }

    try {
      setLoading((prev) => ({ ...prev, mutation: true }))
      await api.updateProduct(productId, payload)
      setProductEdits((prev) => ({ ...prev, [productId]: { price: '', stock: '' } }))
      showStatus('success', 'Product updated.')
      loadProducts()
    } catch (error) {
      handleError(error, 'Unable to update product.')
    } finally {
      setLoading((prev) => ({ ...prev, mutation: false }))
    }
  }

  const handleDeleteProduct = async (productId) => {
    try {
      setLoading((prev) => ({ ...prev, mutation: true }))
      await api.deleteProduct(productId)
      showStatus('success', 'Product deleted.')
      loadProducts()
    } catch (error) {
      handleError(error, 'Unable to delete product.')
    } finally {
      setLoading((prev) => ({ ...prev, mutation: false }))
    }
  }

  const handleAddToCart = async (productId) => {
    const quantity = Number(cartQuantities[productId] || 1)
    if (!Number.isFinite(quantity) || quantity <= 0) {
      showStatus('error', 'Quantity must be at least 1.')
      return
    }

    try {
      setLoading((prev) => ({ ...prev, mutation: true }))
      await api.addToCart({ productId, quantity })
      showStatus('success', 'Added to cart.')
      loadCart()
    } catch (error) {
      handleError(error, 'Unable to add to cart.')
    } finally {
      setLoading((prev) => ({ ...prev, mutation: false }))
    }
  }

  const handleUpdateCart = async (productId) => {
    const quantity = Number(cartQuantities[productId])
    if (!Number.isFinite(quantity) || quantity <= 0) {
      showStatus('error', 'Quantity must be at least 1.')
      return
    }

    try {
      setLoading((prev) => ({ ...prev, mutation: true }))
      await api.updateCart({ productId, quantity })
      showStatus('success', 'Cart updated.')
      loadCart()
    } catch (error) {
      handleError(error, 'Unable to update cart.')
    } finally {
      setLoading((prev) => ({ ...prev, mutation: false }))
    }
  }

  const handleRemoveFromCart = async (productId) => {
    try {
      setLoading((prev) => ({ ...prev, mutation: true }))
      await api.removeFromCart(productId)
      showStatus('success', 'Item removed.')
      loadCart()
    } catch (error) {
      handleError(error, 'Unable to remove item.')
    } finally {
      setLoading((prev) => ({ ...prev, mutation: false }))
    }
  }

  const handleCreateOrder = async (event) => {
    event.preventDefault()
    try {
      setLoading((prev) => ({ ...prev, mutation: true }))
      const response = await api.createOrder(orderForm)
      setOrderForm({ name: '', email: '' })
      showStatus('success', response?.message || 'Order placed successfully.')
      loadOrders()
      loadCart()
    } catch (error) {
      handleError(error, 'Unable to create order.')
    } finally {
      setLoading((prev) => ({ ...prev, mutation: false }))
    }
  }

  return (
    <div className="app">
      <div className="page-bg" aria-hidden="true">
        <span className="orb orb--one" />
        <span className="orb orb--two" />
        <span className="orb orb--three" />
      </div>

      <header className="hero">
        <div className="hero__content">
          <p className="eyebrow">Mini Project</p>
          <h1>Commerce Control Center</h1>
          <p className="subtext">
            Manage products, carts, and orders with a single, high-signal dashboard.
          </p>
          <div className="hero__actions">
            <div className="chip">API: {API_BASE}</div>
            <div className="chip">Cart Items: {cartCount}</div>
            <div className="chip">Products: {products.length}</div>
          </div>
        </div>
        <div className="hero__card">
          <div className="stat">
            <span>Total Products</span>
            <strong>{products.length}</strong>
          </div>
          <div className="stat">
            <span>Inventory Units</span>
            <strong>{inventoryCount}</strong>
          </div>
          <div className="stat">
            <span>Orders</span>
            <strong>{orders.length}</strong>
          </div>
          <div className="stat">
            <span>Revenue</span>
            <strong>{currency.format(orderRevenue)}</strong>
          </div>
        </div>
      </header>

      {status?.message && (
        <div className={`status status--${status.type}`} role="status">
          {status.message}
        </div>
      )}

      <section className="section">
        <div className="section__header">
          <div>
            <h2>Products</h2>
            <p className="section__hint">Build your catalog and keep inventory fresh.</p>
          </div>
          <div className="section__actions">
            <input
              className="input"
              placeholder="Category"
              value={filters.category}
              onChange={(event) => setFilters((prev) => ({ ...prev, category: event.target.value }))}
            />
            <input
              className="input"
              placeholder="Min price"
              type="number"
              value={filters.minPrice}
              onChange={(event) => setFilters((prev) => ({ ...prev, minPrice: event.target.value }))}
            />
            <input
              className="input"
              placeholder="Max price"
              type="number"
              value={filters.maxPrice}
              onChange={(event) => setFilters((prev) => ({ ...prev, maxPrice: event.target.value }))}
            />
            <button className="button button--primary" onClick={() => loadProducts()}>
              {loading.products ? 'Loading...' : 'Apply Filters'}
            </button>
          </div>
        </div>

        <div className="grid">
          {products.map((product) => (
            <div className="card product" key={product._id}>
              <div className="card__header">
                <div>
                  <h3>{product.name}</h3>
                  <p className="muted">{product.description || 'No description provided.'}</p>
                </div>
                <span className="badge">{product.category}</span>
              </div>
              <div className="card__body">
                <p className="price">{currency.format(product.price)}</p>
                <p className="muted">Stock: {product.stock}</p>
                {product.imageUrl && (
                  <img className="product__image" src={product.imageUrl} alt={product.name} />
                )}
              </div>
              <div className="card__footer">
                <div className="inline">
                  <input
                    className="input input--small"
                    type="number"
                    min="1"
                    value={cartQuantities[product._id] || 1}
                    onChange={(event) =>
                      setCartQuantities((prev) => ({ ...prev, [product._id]: event.target.value }))
                    }
                  />
                  <button className="button" onClick={() => handleAddToCart(product._id)}>
                    Add to cart
                  </button>
                </div>
                <div className="inline">
                  <input
                    className="input input--small"
                    type="number"
                    placeholder="New price"
                    value={productEdits[product._id]?.price || ''}
                    onChange={(event) =>
                      setProductEdits((prev) => ({
                        ...prev,
                        [product._id]: { ...prev[product._id], price: event.target.value }
                      }))
                    }
                  />
                  <input
                    className="input input--small"
                    type="number"
                    placeholder="New stock"
                    value={productEdits[product._id]?.stock || ''}
                    onChange={(event) =>
                      setProductEdits((prev) => ({
                        ...prev,
                        [product._id]: { ...prev[product._id], stock: event.target.value }
                      }))
                    }
                  />
                  <button className="button" onClick={() => handleUpdateProduct(product._id)}>
                    Update
                  </button>
                  <button className="button button--ghost" onClick={() => handleDeleteProduct(product._id)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <form className="form" onSubmit={handleCreateProduct}>
          <div className="form__header">
            <div>
              <h3>Create a Product</h3>
              <p className="muted">Add a fresh item to your store in seconds.</p>
            </div>
            <button className="button button--primary" type="submit" disabled={loading.mutation}>
              {loading.mutation ? 'Saving...' : 'Create Product'}
            </button>
          </div>
          <div className="form__grid">
            <input
              className="input"
              placeholder="Name"
              value={newProduct.name}
              onChange={(event) => setNewProduct((prev) => ({ ...prev, name: event.target.value }))}
              required
            />
            <input
              className="input"
              placeholder="Category"
              value={newProduct.category}
              onChange={(event) => setNewProduct((prev) => ({ ...prev, category: event.target.value }))}
              required
            />
            <input
              className="input"
              placeholder="Price"
              type="number"
              min="0"
              value={newProduct.price}
              onChange={(event) => setNewProduct((prev) => ({ ...prev, price: event.target.value }))}
              required
            />
            <input
              className="input"
              placeholder="Stock"
              type="number"
              min="0"
              value={newProduct.stock}
              onChange={(event) => setNewProduct((prev) => ({ ...prev, stock: event.target.value }))}
              required
            />
            <input
              className="input"
              placeholder="Image URL (optional)"
              value={newProduct.imageUrl}
              onChange={(event) => setNewProduct((prev) => ({ ...prev, imageUrl: event.target.value }))}
            />
            <input
              className="input"
              placeholder="Description"
              value={newProduct.description}
              onChange={(event) => setNewProduct((prev) => ({ ...prev, description: event.target.value }))}
            />
          </div>
        </form>
      </section>

      <section className="section">
        <div className="section__header">
          <div>
            <h2>Cart</h2>
            <p className="section__hint">Review what customers are building.</p>
          </div>
          <button className="button" onClick={() => loadCart()}>
            {loading.cart ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
        <div className="card">
          {(cart.items || []).length === 0 ? (
            <p className="muted">Your cart is empty.</p>
          ) : (
            <div className="table">
              <div className="table__row table__row--header">
                <span>Product</span>
                <span>Price</span>
                <span>Quantity</span>
                <span>Actions</span>
              </div>
              {cart.items.map((item) => (
                <div className="table__row" key={item.product?._id || item.product}>
                  <span>{item.product?.name || item.product}</span>
                  <span>{item.product?.price ? currency.format(item.product.price) : '-'}</span>
                  <div className="inline">
                    <input
                      className="input input--small"
                      type="number"
                      min="1"
                      value={cartQuantities[item.product?._id || item.product] || item.quantity}
                      onChange={(event) =>
                        setCartQuantities((prev) => ({
                          ...prev,
                          [item.product?._id || item.product]: event.target.value
                        }))
                      }
                    />
                    <button
                      className="button"
                      onClick={() => handleUpdateCart(item.product?._id || item.product)}
                    >
                      Update
                    </button>
                  </div>
                  <button
                    className="button button--ghost"
                    onClick={() => handleRemoveFromCart(item.product?._id || item.product)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="section__header">
          <div>
            <h2>Orders</h2>
            <p className="section__hint">Track purchases and customer details.</p>
          </div>
          <button className="button" onClick={() => loadOrders()}>
            {loading.orders ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
        <div className="grid grid--two">
          <form className="form" onSubmit={handleCreateOrder}>
            <div className="form__header">
              <div>
                <h3>Create Order</h3>
                <p className="muted">Checkout the current cart in one step.</p>
              </div>
              <button className="button button--primary" type="submit" disabled={loading.mutation}>
                {loading.mutation ? 'Placing...' : 'Place Order'}
              </button>
            </div>
            <input
              className="input"
              placeholder="Customer name"
              value={orderForm.name}
              onChange={(event) => setOrderForm((prev) => ({ ...prev, name: event.target.value }))}
              required
            />
            <input
              className="input"
              placeholder="Customer email"
              type="email"
              value={orderForm.email}
              onChange={(event) => setOrderForm((prev) => ({ ...prev, email: event.target.value }))}
              required
            />
          </form>
          <div className="card">
            {orders.length === 0 ? (
              <p className="muted">No orders yet.</p>
            ) : (
              <div className="order-list">
                {orders.map((order) => (
                  <div key={order._id} className="order-card">
                    <div>
                      <h4>Order #{order._id.slice(-6)}</h4>
                      <p className="muted">{order.customer?.name} · {order.customer?.email}</p>
                    </div>
                    <div className="order-meta">
                      <span>{currency.format(order.totalAmount)}</span>
                      <span className="muted">{formatDate(order.createdAt)}</span>
                    </div>
                    <ul>
                      {order.items.map((item) => (
                        <li key={`${order._id}-${item.product}`}>
                          {item.name} × {item.quantity}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default App
