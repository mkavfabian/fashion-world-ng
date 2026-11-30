
import { createClient } from '@supabase/supabase-js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({
      error: 'Method not allowed'
    })
  }

  try {
    // 1. Get payment reference
    const reference = req.query.reference

    if (!reference || typeof reference !== 'string') {
      return res.status(400).json({
        error: 'Payment reference is required.'
      })
    }

    // 2. Get environment variables
    const paystackKey = process.env.PAY_KEY?.trim()

    const supabaseUrl =
      process.env.SUPABASE_URL?.trim() ||
      process.env.VITE_SUPABASE_URL?.trim()

    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()

    if (!paystackKey || !supabaseUrl || !supabaseKey) {
      return res.status(500).json({
        error: 'Payment verification configuration is incomplete.'
      })
    }

    const supabase = createClient(
      supabaseUrl,
      supabaseKey
    )

    // 3. Verify payment directly with Paystack
    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${paystackKey}`,
          'Content-Type': 'application/json'
        }
      }
    )

    const paymentData = await paystackResponse.json()

    if (
      !paystackResponse.ok ||
      !paymentData.status ||
      paymentData.data?.status !== 'success'
    ) {
      return res.status(400).json({
        success: false,
        error: 'Payment could not be verified as successful.'
      })
    }

    const payment = paymentData.data

    // 4. Confirm payment reference and currency
    if (
      payment.reference !== reference ||
      payment.currency !== 'NGN'
    ) {
      return res.status(400).json({
        success: false,
        error: 'Payment details do not match.'
      })
    }

    // 5. Read transaction metadata
    let metadata = payment.metadata

    if (typeof metadata === 'string') {
      metadata = JSON.parse(metadata)
    }

    const customer = metadata?.customer
    const items = metadata?.items

    if (
      metadata?.order_type !== 'fashion_world_ng' ||
      !customer ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        success: false,
        error: 'Order information is missing from the payment.'
      })
    }

    // 6. Validate the order amounts
    const subtotal = Number(metadata.subtotal)
    const deliveryFee = Number(metadata.delivery_fee)
    const total = Number(metadata.total)

    const expectedAmountKobo = Math.round(total * 100)

    if (
      !Number.isFinite(subtotal) ||
      !Number.isFinite(deliveryFee) ||
      !Number.isFinite(total) ||
      subtotal <= 0 ||
      deliveryFee !== 6000 ||
      total !== subtotal + deliveryFee ||
      payment.amount !== expectedAmountKobo
    ) {
      return res.status(400).json({
        success: false,
        error: 'The amount paid does not match the order total.'
      })
    }

    // 7. Check whether this payment was already recorded
    const {
      data: existingOrder,
      error: existingOrderError
    } = await supabase
      .from('orders')
      .select('id, order_number, payment_status')
      .eq('payment_reference', reference)
      .maybeSingle()

    if (existingOrderError) {
      console.error('Existing order lookup error:', existingOrderError)

      throw new Error(
        `Could not check existing order: ${existingOrderError.message}`
      )
    }

    if (existingOrder) {
      return res.status(200).json({
        success: true,
        message: 'Payment and order already verified.',
        reference,
        orderNumber: existingOrder.order_number,
        paymentStatus: existingOrder.payment_status
      })
    }

    // 8. Validate customer details
    const email = payment.customer?.email?.trim()

    if (
      !email ||
      !customer.fullName ||
      !customer.phone ||
      !customer.address ||
      !customer.city ||
      !customer.state
    ) {
      throw new Error('Customer information is incomplete.')
    }

    // 9. Find existing customer
    let {
      data: customerRecord,
      error: customerLookupError
    } = await supabase
      .from('customers')
      .select('id')
      .eq('email', email)
      .maybeSingle()

    if (customerLookupError) {
      console.error('Customer lookup error:', customerLookupError)
      throw new Error(
        `Could not find customer information: ${customerLookupError.message}`
      )
    }

    // 10. Create customer if one does not exist
    if (!customerRecord) {
      const {
        data: newCustomer,
        error: customerInsertError
      } = await supabase
        .from('customers')
        .insert({
          full_name: customer.fullName.trim(),
          email,
          phone: customer.phone.trim(),
          address: customer.address.trim(),
          city: customer.city.trim(),
          state: customer.state.trim()
        })
        .select('id')
        .single()

      if (customerInsertError) {
        console.error('Customer creation error:', customerInsertError)
        throw new Error(
          `Could not save customer information: ${customerInsertError.message}`
        )
      }

      customerRecord = newCustomer
    }

    // 11. Generate order number
    const orderNumber =
      `FWNG-${Date.now()}-${Math.floor(Math.random() * 10000)}`

    // 12. Create order in Supabase
    const {
      data: order,
      error: orderError
    } = await supabase
      .from('orders')
      .insert({
        customer_id: customerRecord.id,
        order_number: orderNumber,
        status: 'processing',
        payment_status: 'paid',
        payment_method: 'paystack',
        payment_reference: reference,
        subtotal,
        delivery_fee: deliveryFee,
        total,
        delivery_address: customer.address.trim()
      })
      .select('id, order_number')
      .single()

    if (orderError) {
      console.error('Order creation error:', orderError)
      throw new Error(
        `Payment verified, but order could not be saved: ${orderError.message}`
      )
    }

    // 13. Save purchased products
    const orderItems = items.map(item => ({
      order_id: order.id,
      product_id: item.productId,
      product_name: item.name,
      size: String(item.size),
      quantity: item.quantity,
      unit_price: Number(item.price)
    }))

    const {
      error: itemsError
    } = await supabase
      .from('order_items')
      .insert(orderItems)

    if (itemsError) {
      console.error('Order items creation error:', itemsError)

      throw new Error(
        `Payment was verified and the order was created, but its products could not be saved: ${itemsError.message}`
      )
    }

    // 14. Return successful verification
    return res.status(200).json({
      success: true,
      message: 'Payment successfully verified and order recorded.',
      reference,
      orderNumber: order.order_number,
      amount: payment.amount,
      currency: payment.currency
    })

  } catch (error) {
    console.error('Payment verification error:', error)

    return res.status(500).json({
      success: false,
      error: error.message ||
        'An error occurred while verifying payment.'
    })
  }
}
