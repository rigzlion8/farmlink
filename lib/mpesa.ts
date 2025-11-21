import axios from 'axios'
import crypto from 'crypto'

const MPESA_BASE_URL =
  process.env.MPESA_ENVIRONMENT === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke'

let accessToken: string | null = null
let tokenExpiry: Date | null = null

const getAccessToken = async (): Promise<string> => {
  if (accessToken && tokenExpiry && new Date() < tokenExpiry) {
    return accessToken
  }

  const consumerKey = process.env.MPESA_CONSUMER_KEY!
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET!
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64')

  try {
    const response = await axios.get(
      `${MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    )

    accessToken = response.data.access_token
    tokenExpiry = new Date(Date.now() + (response.data.expires_in - 60) * 1000)

    return accessToken
  } catch (error) {
    console.error('M-Pesa token error:', error)
    throw new Error('Failed to get M-Pesa access token')
  }
}

export const initiateSTKPush = async ({
  phoneNumber,
  amount,
  accountReference,
  transactionDesc,
}: {
  phoneNumber: string
  amount: number
  accountReference: string
  transactionDesc: string
}) => {
  const token = await getAccessToken()
  const shortcode = process.env.MPESA_SHORTCODE!
  const passkey = process.env.MPESA_PASSKEY!
  const callbackUrl = process.env.MPESA_CALLBACK_URL!

  // Format phone number (254XXXXXXXXX)
  const formattedPhone = phoneNumber.startsWith('0')
    ? `254${phoneNumber.slice(1)}`
    : phoneNumber.startsWith('+')
    ? phoneNumber.slice(1)
    : phoneNumber

  const timestamp = new Date()
    .toISOString()
    .replace(/[^0-9]/g, '')
    .slice(0, -3)

  const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString(
    'base64'
  )

  try {
    const response = await axios.post(
      `${MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest`,
      {
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: amount,
        PartyA: formattedPhone,
        PartyB: shortcode,
        PhoneNumber: formattedPhone,
        CallBackURL: callbackUrl,
        AccountReference: accountReference,
        TransactionDesc: transactionDesc,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    )

    return {
      checkoutRequestID: response.data.CheckoutRequestID,
      customerMessage: response.data.CustomerMessage,
      responseCode: response.data.ResponseCode,
    }
  } catch (error: any) {
    console.error('M-Pesa STK Push error:', error.response?.data || error)
    throw new Error(
      error.response?.data?.errorMessage || 'Failed to initiate M-Pesa payment'
    )
  }
}

export const verifyMpesaWebhook = (data: any, signature: string): boolean => {
  // M-Pesa webhook verification logic
  // In production, verify the signature from Safaricom
  return true
}

