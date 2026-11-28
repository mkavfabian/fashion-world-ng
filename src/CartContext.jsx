
import { createContext, useContext, useState } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])

  function addToCart(product, size, quantity = 1) {
    const cartKey = `${product.id}-${size}`

    setCart((currentCart) => {
      const existingItem = currentCart.find(
        (item) => item.cartKey === cartKey
      )

      if (existingItem) {
        return currentCart.map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                quantity: item.quantity + quantity
              }
            : item
        )
      }

      return [
        ...currentCart,
        {
          cartKey,
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image_urls?.[0] || '',
          size,
          quantity
        }
      ]
    })
  }

  function updateQuantity(cartKey, change) {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                quantity: item.quantity + change
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  function removeFromCart(cartKey) {
    setCart((currentCart) =>
      currentCart.filter(
        (item) => item.cartKey !== cartKey
      )
    )
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  )

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        cartCount,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
