
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from './CartContext'

function CheckoutPage() {
  const { cart, cartTotal } = useCart()

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: ''
  })

  const [loading, setLoading] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    })
  }

  function createWhatsAppMessage() {
    const whatsappNumber = '2349073465324'

    const orderItems = cart.map((item, index) => {
      return `${index + 1}. ${item.name}
Size: ${item.size}
Quantity: ${item.quantity}
Price: ₦${Number(item.price).toLocaleString()}
Subtotal: ₦${(
        Number(item.price) * item.quantity
      ).toLocaleString()}`
    }).join('\n\n')

    const message = `Hello Fashion World NG! I want to place an order.

CUSTOMER DETAILS
Name: ${formData.fullName}
Phone: ${formData.phone}
Email: ${formData.email}

DELIVERY DETAILS
Address: ${formData.address}
City: ${formData.city}
State: ${formData.state}

ORDER DETAILS
${orderItems}

TOTAL: ₦${Number(cartTotal).toLocaleString()}

Please assist me with my order. Thank you!`

    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (cart.length === 0 || loading) return

    setLoading(true)
    setPaymentError('')

    try {
      const response = await fetch('/api/initialize-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          items: cart.map(item => ({
            productId: item.productId,
            size: item.size,
            quantity: item.quantity
          })),
          customer: {
            fullName: formData.fullName.trim(),
            phone: formData.phone.trim(),
            address: formData.address.trim(),
            city: formData.city.trim(),
            state: formData.state.trim()
          }
        })
      })

      const responseText = await response.text()

      let data

      try {
        data = responseText ? JSON.parse(responseText) : {}
      } catch {
        console.error(
          'Payment API returned non-JSON:',
          responseText
        )

        throw new Error(
          `Payment API returned an invalid response. HTTP ${response.status}. Please check the Vercel API server.`
        )
      }

      if (!response.ok) {
        console.error('Payment API error:', data)

        throw new Error(
          data.error ||
          data.message ||
          `Payment initialization failed. HTTP ${response.status}.`
        )
      }

      if (!data.authorizationUrl) {
        console.error('Missing Paystack authorization URL:', data)

        throw new Error(
          'Paystack did not return a payment authorization URL.'
        )
      }

      let paymentUrl

      try {
        paymentUrl = new URL(data.authorizationUrl)
      } catch {
        console.error(
          'Invalid authorization URL:',
          data.authorizationUrl
        )

        throw new Error(
          'Paystack returned an incorrectly formatted payment URL.'
        )
      }

      if (
        paymentUrl.protocol !== 'https:' ||
        paymentUrl.hostname !== 'checkout.paystack.com'
      ) {
        console.error('Unexpected payment URL:', paymentUrl.href)

        throw new Error(
          'The payment service returned an unexpected payment URL.'
        )
      }

      window.location.assign(paymentUrl.href)

    } catch (error) {
      console.error('Checkout error:', error)

      setPaymentError(
        error.message ||
        'Something went wrong while starting payment.'
      )
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    padding: '13px',
    marginTop: '7px',
    marginBottom: '18px',
    border: '1px solid #ccc',
    borderRadius: '5px',
    boxSizing: 'border-box',
    fontSize: '15px'
  }

  const labelStyle = {
    fontWeight: '600',
    color: '#222'
  }

  const buttonStyle = {
    width: '100%',
    padding: '15px',
    background: '#C5A66A',
    color: '#090909',
    border: 'none',
    borderRadius: '5px',
    fontWeight: 'bold',
    cursor: loading ? 'not-allowed' : 'pointer',
    marginTop: '15px',
    opacity: loading ? 0.7 : 1
  }

  if (cart.length === 0) {
    return (
      <div style={{
        padding: '60px 20px',
        textAlign: 'center'
      }}>
        <h2>Your cart is empty</h2>
        <Link to="/products">Continue Shopping</Link>
      </div>
    )
  }

  return (
    <div style={{
      maxWidth: '1100px',
      margin: '40px auto',
      padding: '20px'
    }}>
      <h1 style={{ textAlign: 'center' }}>CHECKOUT</h1>

      <p style={{ textAlign: 'center', color: '#666' }}>
        Complete your delivery information
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '35px',
        marginTop: '35px'
      }}>
        <form onSubmit={handleSubmit}>
          <h2>Delivery Information</h2>

          <label style={labelStyle}>Full Name</label>
          <input
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            style={inputStyle}
            placeholder="Enter your full name"
            required
          />

          <label style={labelStyle}>Phone Number</label>
          <input
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            style={inputStyle}
            placeholder="Enter your phone number"
            required
          />

          <label style={labelStyle}>Email Address</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            style={inputStyle}
            placeholder="Enter your email address"
            required
          />

          <label style={labelStyle}>Delivery Address</label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            style={{
              ...inputStyle,
              minHeight: '90px'
            }}
            placeholder="Enter your full delivery address"
            required
          />

          <label style={labelStyle}>City</label>
          <input
            name="city"
            value={formData.city}
            onChange={handleChange}
            style={inputStyle}
            placeholder="Enter your city"
            required
          />

          <label style={labelStyle}>State</label>
          <input
            name="state"
            value={formData.state}
            onChange={handleChange}
            style={inputStyle}
            placeholder="Enter your state"
            required
          />

          <button
            type="submit"
            style={buttonStyle}
            disabled={loading}
          >
            {loading
              ? 'PROCESSING YOUR ORDER...'
              : 'PLACE ORDER'}
          </button>

          {paymentError && (
            <div style={{
              marginTop: '20px',
              padding: '15px',
              border: '1px solid #d99',
              borderRadius: '5px',
              background: '#fff5f5'
            }}>
              <p style={{ color: '#a22' }}>
                {paymentError}
              </p>

              <p>
                You can try payment again or continue your order
                through WhatsApp.
              </p>

              <a
                href={createWhatsAppMessage()}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block',
                  padding: '13px',
                  textAlign: 'center',
                  background: '#25D366',
                  color: '#fff',
                  borderRadius: '5px',
                  textDecoration: 'none',
                  fontWeight: 'bold'
                }}
              >
                CONTINUE ON WHATSAPP
              </a>
            </div>
          )}

          <div style={{ marginTop: '20px' }}>
            <Link to="/products">
              ← Continue Shopping
            </Link>
          </div>
        </form>

        <div>
          <h2>Your Order</h2>

          {cart.map((item) => (
            <div
              key={item.cartKey}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '15px',
                padding: '15px 0',
                borderBottom: '1px solid #ddd'
              }}
            >
              <div>
                <strong>{item.name}</strong>
                <p>Size: {item.size}</p>
                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>
                ₦{(
                  Number(item.price) * item.quantity
                ).toLocaleString()}
              </strong>
            </div>
          ))}

          <h2 style={{ marginTop: '25px' }}>
            Total: ₦{Number(cartTotal).toLocaleString()}
          </h2>

          <Link to="/cart">← Back to Cart</Link>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
