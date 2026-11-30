import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

function PaymentCallback() {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('checking')
  const [message, setMessage] = useState('Verifying your payment. Please wait...')

  useEffect(() => {
    async function verifyPayment() {
      const reference = searchParams.get('reference')

      if (!reference) {
        setStatus('failed')
        setMessage('Payment reference was not found.')
        return
      }

      try {
        const response = await fetch(
          `/api/verify-payment?reference=${encodeURIComponent(reference)}`
        )

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Payment verification failed.')
        }

        setStatus('success')
        setMessage('Your payment has been successfully verified.')
      } catch (error) {
        setStatus('failed')
        setMessage(error.message || 'We could not verify your payment.')
      }
    }

    verifyPayment()
  }, [searchParams])

  return (
    <div style={{
      maxWidth: '600px',
      margin: '80px auto',
      padding: '30px',
      textAlign: 'center'
    }}>
      <h1>
        {status === 'checking' && 'Checking Payment'}
        {status === 'success' && 'Payment Successful'}
        {status === 'failed' && 'Payment Not Verified'}
      </h1>

      <p>{message}</p>

      {status === 'checking' && <p>Please do not close this page.</p>}

      {status === 'success' && (
        <Link to="/">Return to Home</Link>
      )}

      {status === 'failed' && (
        <Link to="/checkout">Return to Checkout</Link>
      )}
    </div>
  )
}

export default PaymentCallback