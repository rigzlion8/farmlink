import axios from 'axios'
import crypto from 'crypto'

const PAYSTACK_BASE_URL = 'https://api.paystack.co'
const secretKey =
  process.env.PAYSTACK_MODE === 'live'
    ? process.env.PAYSTACK_SECRET_KEY!
    : process.env.PAYSTACK_SECRET_KEY!

export const initializePayment = async ({
  email,
  amount,
  reference,
  metadata,
}: {
  email: string
  amount: number // in kobo (smallest currency unit)
  reference: string
  metadata?: Record<string, any>
}) => {
  try {
    const response = await axios.post(
      `${PAYSTACK_BASE_URL}/transaction/initialize`,
      {
        email,
        amount: amount * 100, // Convert to kobo
        reference,
        metadata,
        callback_url: `${process.env.APP_URL}/api/webhooks/paystack/callback`,
      },
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
      }
    )

    return {
      authorizationUrl: response.data.data.authorization_url,
      accessCode: response.data.data.access_code,
      reference: response.data.data.reference,
    }
  } catch (error: any) {
    console.error('Paystack initialization error:', error.response?.data || error)
    throw new Error(
      error.response?.data?.message || 'Failed to initialize Paystack payment'
    )
  }
}

export const verifyPayment = async (reference: string) => {
  try {
    const response = await axios.get(
      `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
        },
      }
    )

    return {
      status: response.data.data.status,
      amount: response.data.data.amount / 100, // Convert from kobo
      reference: response.data.data.reference,
      customer: response.data.data.customer,
      metadata: response.data.data.metadata,
    }
  } catch (error: any) {
    console.error('Paystack verification error:', error.response?.data || error)
    throw new Error(
      error.response?.data?.message || 'Failed to verify Paystack payment'
    )
  }
}

export const verifyPaystackWebhook = (
  body: string,
  signature: string
): boolean => {
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_WEBHOOK_SECRET!)
    .update(body)
    .digest('hex')

  return hash === signature
}

