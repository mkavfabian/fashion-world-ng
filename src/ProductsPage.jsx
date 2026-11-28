
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { useCart } from './CartContext'

const WHATSAPP_NUMBER = '2349073465324'

function ProductsPage() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedSizes, setSelectedSizes] = useState({})
  const [quantities, setQuantities] = useState({})

  const { addToCart, cartCount } = useCart()
  const navigate = useNavigate()

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setProducts(data || [])
      }

      setLoading(false)
    }

    fetchProducts()
  }, [])

  function orderOnWhatsApp(product) {
    const size =
      selectedSizes[product.id] || product.sizes?.[0]

    if (!size) {
      alert('Please select a shoe size.')
      return
    }

    const quantity = quantities[product.id] || 1

    const message =
      `Hello Fashion World NG! I want to order:\n\n` +
      `Product: ${product.name}\n` +
      `Size: ${size}\n` +
      `Quantity: ${quantity}\n` +
      `Price: ₦${Number(product.price).toLocaleString()}\n` +
      `Total: ₦${(Number(product.price) * quantity).toLocaleString()}`

    const whatsappLink =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`

    window.open(whatsappLink, '_blank')
  }

  function handleAddToCart(product, selectedSize, quantity) {
    addToCart(product, selectedSize, quantity)

    alert('Product added to cart!')

    navigate('/cart')
  }

  return (
    <main style={{
      backgroundColor: '#F5F0E7',
      color: '#090909',
      minHeight: '100vh'
    }}>

      <header style={{
        backgroundColor: '#090909',
        color: '#C5A66A',
        padding: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '15px'
      }}>
        <Link
          to="/"
          style={{
            color: '#C5A66A',
            textDecoration: 'none',
            fontSize: '22px',
            fontWeight: 'bold'
          }}
        >
          FWNG
        </Link>

        <nav style={{
          display: 'flex',
          gap: '20px',
          alignItems: 'center'
        }}>
          <Link to="/" style={{ color: '#F5F0E7' }}>
            Home
          </Link>

          <Link to="/products" style={{ color: '#F5F0E7' }}>
            Products
          </Link>

          <Link to="/cart" style={{ color: '#C5A66A' }}>
            Cart ({cartCount})
          </Link>
        </nav>
      </header>

      <section style={{
        backgroundColor: '#090909',
        color: '#F5F0E7',
        textAlign: 'center',
        padding: '55px 20px'
      }}>
        <h1 style={{ color: '#C5A66A' }}>
          OUR COLLECTION
        </h1>

        <p>Discover luxury. Experience elegance.</p>
      </section>

      <section style={{ padding: '45px 20px' }}>

        {loading ? (
          <p style={{ textAlign: 'center' }}>
            Loading products...
          </p>
        ) : error ? (
          <p style={{ textAlign: 'center' }}>{error}</p>
        ) : products.length === 0 ? (
          <p style={{ textAlign: 'center' }}>
            Our collection is coming soon.
          </p>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '25px',
            maxWidth: '1200px',
            margin: 'auto'
          }}>
            {products.map((product) => {
              const selectedSize =
                selectedSizes[product.id] ||
                product.sizes?.[0] ||
                ''

              const quantity = quantities[product.id] || 1

              return (
                <article
                  key={product.id}
                  style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    padding: '15px',
                    boxShadow: '0 3px 12px rgba(0,0,0,0.08)'
                  }}
                >
                  {product.image_urls?.[0] && (
                    <img
                      src={product.image_urls[0]}
                      alt={product.name}
                      style={{
                        width: '100%',
                        height: '260px',
                        objectFit: 'cover'
                      }}
                    />
                  )}

                  <h3>{product.name}</h3>

                  <p style={{
                    color: '#9B793F',
                    fontWeight: 'bold',
                    fontSize: '19px'
                  }}>
                    ₦{Number(product.price).toLocaleString()}
                  </p>

                  <p>{product.category}</p>

                  <strong>Select Size:</strong>

                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    margin: '12px 0'
                  }}>
                    {product.sizes?.map((size) => (
                      <button
                        key={size}
                        onClick={() =>
                          setSelectedSizes((current) => ({
                            ...current,
                            [product.id]: size
                          }))
                        }
                        style={{
                          padding: '9px 13px',
                          border: '1px solid #C5A66A',
                          backgroundColor:
                            String(selectedSize) === String(size)
                              ? '#C5A66A'
                              : '#ffffff',
                          cursor: 'pointer'
                        }}
                      >
                        {size}
                      </button>
                    ))}
                  </div>

                  <strong>Quantity:</strong>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '15px',
                    margin: '12px 0'
                  }}>
                    <button
                      onClick={() =>
                        setQuantities((current) => ({
                          ...current,
                          [product.id]: Math.max(1, quantity - 1)
                        }))
                      }
                    >
                      −
                    </button>

                    <strong>{quantity}</strong>

                    <button
                      onClick={() =>
                        setQuantities((current) => ({
                          ...current,
                          [product.id]: quantity + 1
                        }))
                      }
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => orderOnWhatsApp(product)}
                    style={{
                      width: '100%',
                      padding: '13px',
                      backgroundColor: '#168B45',
                      color: '#ffffff',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      marginTop: '8px'
                    }}
                  >
                    ORDER ON WHATSAPP
                  </button>

                  <button
                    onClick={() =>
                      handleAddToCart(product, selectedSize, quantity)
                    }
                    style={{
                      width: '100%',
                      padding: '13px',
                      backgroundColor: '#C5A66A',
                      color: '#090909',
                      border: 'none',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      marginTop: '10px'
                    }}
                  >
                    ADD TO CART
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with Fashion World NG on WhatsApp"
        style={{
          position: 'fixed',
          bottom: '22px',
          right: '22px',
          backgroundColor: '#168B45',
          color: '#ffffff',
          padding: '14px 18px',
          borderRadius: '30px',
          textDecoration: 'none',
          fontWeight: 'bold',
          zIndex: 1000
        }}
      >
        WhatsApp Us
      </a>

    </main>
  )
}

export default ProductsPage
