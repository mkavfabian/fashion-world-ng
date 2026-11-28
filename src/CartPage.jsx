
import { Link } from 'react-router-dom'
import { useCart } from './CartContext'

function CartPage() {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    cartTotal
  } = useCart()

  if (cart.length === 0) {
    return (
      <div style={{
        maxWidth: '900px',
        margin: '80px auto',
        padding: '20px',
        textAlign: 'center'
      }}>
        <h1>Your Shopping Cart</h1>
        <p>Your cart is currently empty.</p>
        <Link to="/" style={{
          color: '#C5A66A',
          fontWeight: 'bold'
        }}>
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <div style={{
      maxWidth: '1100px',
      margin: '40px auto',
      padding: '20px'
    }}>
      <h1 style={{ textAlign: 'center' }}>
        YOUR SHOPPING CART
      </h1>

      {cart.map((item) => (
        <div
          key={item.cartKey}
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            padding: '20px 0',
            borderBottom: '1px solid #ddd'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '15px'
          }}>
            {item.image && (
              <img
                src={item.image}
                alt={item.name}
                style={{
                  width: '100px',
                  height: '100px',
                  objectFit: 'cover',
                  borderRadius: '6px'
                }}
              />
            )}

            <div>
              <h3>{item.name}</h3>
              <p>Size: {item.size}</p>
              <p>Price: ₦{item.price.toLocaleString()}</p>
            </div>
          </div>

          <div>
            <p><strong>Quantity</strong></p>

            <button
              onClick={() => updateQuantity(item.cartKey, -1)}
              style={{ padding: '8px 14px', cursor: 'pointer' }}
            >
              −
            </button>

            <strong style={{ margin: '0 15px' }}>
              {item.quantity}
            </strong>

            <button
              onClick={() => updateQuantity(item.cartKey, 1)}
              style={{ padding: '8px 14px', cursor: 'pointer' }}
            >
              +
            </button>
          </div>

          <div>
            <strong>
              ₦{(item.price * item.quantity).toLocaleString()}
            </strong>

            <br />

            <button
              onClick={() => removeFromCart(item.cartKey)}
              style={{
                marginTop: '12px',
                background: '#090909',
                color: 'white',
                border: 'none',
                padding: '9px 14px',
                cursor: 'pointer'
              }}
            >
              REMOVE
            </button>
          </div>
        </div>
      ))}

      <div style={{
        textAlign: 'right',
        marginTop: '30px'
      }}>
        <h2>
          Total: ₦{cartTotal.toLocaleString()}
        </h2>

        <Link
          to="/"
          style={{
            display: 'inline-block',
            marginRight: '15px',
            color: '#090909'
          }}
        >
          Continue Shopping
        </Link>

        <Link
          to="/checkout"
          style={{
            display: 'inline-block',
            background: '#C5A66A',
            color: '#090909',
            padding: '14px 25px',
            textDecoration: 'none',
            fontWeight: 'bold',
            borderRadius: '5px'
          }}
        >
          PROCEED TO CHECKOUT
        </Link>
      </div>
    </div>
  )
}

export default CartPage
