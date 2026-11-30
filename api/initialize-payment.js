
import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      error: 'Method not allowed'
    })
  }

  try {
    const { email, items, customer } = req.body || {}

    // 1. Validate customer information
    if (
      typeof email !== 'string' ||
      !email.trim() ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !customer?.fullName?.trim?.() ||
      !customer?.phone?.trim?.() ||
      !customer?.address?.trim?.() ||
      !customer?.city?.trim?.() ||
      !customer?.state?.trim?.()
    ) {
      return res.status(400).json({
        error: 'Please provide complete customer and order details.'
      })
    }

    // 2. Read environment variables safely
    const getEnv = (name) => {
      const value = process.env[name]
      return typeof value === 'string' ? value.trim() : ''
    }

    const paystackKey = getEnv('PAY_KEY')

    const supabaseUrl =
      getEnv('SUPABASE_URL') ||
      getEnv('VITE_SUPABASE_URL')

    const supabaseKey = getEnv('SUPABASE_SERVICE_ROLE_KEY')

    // 3. Check required configuration
    const diagnostics = {
      PAY_KEY: Boolean(paystackKey),
      SUPABASE_URL: Boolean(supabaseUrl),
      SUPABASE_SERVICE_ROLE_KEY: Boolean(supabaseKey)
    }

    if (
      !diagnostics.PAY_KEY ||
      !diagnostics.SUPABASE_URL ||
      !diagnostics.SUPABASE_SERVICE_ROLE_KEY
    ) {
      console.error('Payment environment check:', diagnostics)

      return res.status(500).json({
        error: 'Payment configuration is incomplete.',
        diagnostics
      })
    }

    // 4. Validate order items
    if (
      items.some(item =>
        !item ||
        typeof item.productId !== 'string' ||
        !item.productId.trim() ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 100 ||
        (
          typeof item.size !== 'string' &&
          typeof item.size !== 'number'
        )
      )
    ) {
      return res.status(400).json({
        error: 'Invalid order items.'
      })
    }

    const productIds = [
      ...new Set(items.map(item => item.productId))
    ]

    // 5. Connect to Supabase
    const supabase = createClient(
      supabaseUrl,
      supabaseKey
    )

    const {
      data: products,
      error: productsError
    } = await supabase
      .from('products')
      .select('id, name, price, sizes, is_active')
      .in('id', productIds)

    if (productsError) {
      console.error('Supabase product error:', productsError)

      throw new Error('Could not verify products in Supabase.')
    }

    if (!products) {
      throw new Error('Could not retrieve products from Supabase.')
    }

    // 6. Verify products, prices and sizes
    let subtotalKobo = 0

    const verifiedItems = items.map(item => {
      const product = products.find(
        product => product.id === item.productId
      )

      if (!product || !product.is_active) {
        throw new Error('A product is unavailable.')
      }

      if (
        !Array.isArray(product.sizes) ||
        !product.sizes.map(String).includes(String(item.size))
      ) {
        throw new Error('The selected product size is unavailable.')
      }

      const price = Number(product.price)

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error('Invalid product price.')
      }

      subtotalKobo += Math.round(price * 100) * item.quantity

      return {
        productId: product.id,
        name: product.name,
        size: String(item.size),
        quantity: item.quantity,
        price
      }
    })

    // 7. Add fixed delivery fee of ₦6,000
    const deliveryFee = 6000
    const deliveryFeeKobo = deliveryFee * 100
    const totalKobo = subtotalKobo + deliveryFeeKobo

    if (
      !Number.isSafeInteger(totalKobo) ||
      totalKobo <= 0
    ) {
      return res.status(400).json({
        error: 'Invalid payment amount.'
      })
    }

    // 8. Generate unique payment reference
    const reference = `FWNG-${Date.now()}-${randomUUID()}`

    // 9. Initialize Paystack transaction
    const paystackResponse = await fetch(
      'https://api.paystack.co/transaction/initialize',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${paystackKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          amount: totalKobo,
          currency: 'NGN',
          reference,
          callback_url:
            `${getEnv('APP_URL') || 'https://fashion-world-ng.vercel.app'}/payment/callback`,
          metadata: {
            order_type: 'fashion_world_ng',
            customer,
            items: verifiedItems,
            subtotal: subtotalKobo / 100,
            delivery_fee: deliveryFee,
            total: totalKobo / 100
          }
        })
      }
    )

    // 10. Read Paystack response safely
    const responseText = await paystackResponse.text()

    let paymentData

    try {
      paymentData = JSON.parse(responseText)
    } catch {
      console.error(
        'Invalid Paystack response:',
        responseText.slice(0, 300)
      )

      throw new Error('Paystack returned an invalid response.')
    }

    if (
      !paystackResponse.ok ||
      !paymentData.status ||
      !paymentData.data?.authorization_url
    ) {
      console.error('Paystack initialization failed:', paymentData)

      throw new Error(
        paymentData.message || 'Could not initialize payment.'
      )
    }

    // 11. Return Paystack checkout link
    return res.status(200).json({
      success: true,
      authorizationUrl: paymentData.data.authorization_url,
      reference: paymentData.data.reference
    })

  } catch (error) {
    console.error('Payment initialization error:', error)

    return res.status(500).json({
      error: error.message || 'Payment initialization failed.'
    })
  }
}
