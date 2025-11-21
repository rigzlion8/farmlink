import { initiateSTKPush } from '@/lib/mpesa'
import axios from 'axios'

jest.mock('axios')
const mockedAxios = axios as jest.Mocked<typeof axios>

describe('M-Pesa Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.MPESA_ENVIRONMENT = 'sandbox'
    process.env.MPESA_CONSUMER_KEY = 'test-key'
    process.env.MPESA_CONSUMER_SECRET = 'test-secret'
    process.env.MPESA_SHORTCODE = '174379'
    process.env.MPESA_PASSKEY = 'test-passkey'
    process.env.MPESA_CALLBACK_URL = 'http://localhost:3200/api/webhooks/mpesa'
  })

  it('should initiate STK push successfully', async () => {
    // Mock token request
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        access_token: 'test-token',
        expires_in: 3600,
      },
    })

    // Mock STK push request
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        CheckoutRequestID: 'test-checkout-id',
        CustomerMessage: 'Success. Request accepted for processing',
        ResponseCode: '0',
      },
    })

    const result = await initiateSTKPush({
      phoneNumber: '254700000000',
      amount: 1000,
      accountReference: 'TEST-REF',
      transactionDesc: 'Test payment',
    })

    expect(result.checkoutRequestID).toBe('test-checkout-id')
    expect(result.responseCode).toBe('0')
  })

  it('should handle errors gracefully', async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error('Network error'))

    await expect(
      initiateSTKPush({
        phoneNumber: '254700000000',
        amount: 1000,
        accountReference: 'TEST-REF',
        transactionDesc: 'Test payment',
      })
    ).rejects.toThrow()
  })
})

