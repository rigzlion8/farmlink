import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendPaymentConfirmationEmail } from '@/lib/email'
import axios from 'axios'

const MPESA_BASE_URL =
  process.env.MPESA_ENVIRONMENT === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke'

const getAccessToken = async (): Promise<string> => {
  const consumerKey = process.env.MPESA_CONSUMER_KEY!
  const consumerSecret = process.env.MPESA_CONSUMER_SECRET!
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64')

  const response = await axios.get(
    `${MPESA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  )

  return response.data.access_token
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()

    // Verify webhook signature in production
    // For now, we'll process the callback

    const {
      Body: {
        stkCallback: {
          CheckoutRequestID,
          ResultCode,
          ResultDesc,
          CallbackMetadata,
        },
      },
    } = body

    if (ResultCode === 0) {
      // Payment successful
      const metadata = CallbackMetadata?.Item || []
      const amount = metadata.find((item: any) => item.Name === 'Amount')?.Value
      const mpesaReceiptNumber = metadata.find(
        (item: any) => item.Name === 'MpesaReceiptNumber'
      )?.Value
      const phoneNumber = metadata.find(
        (item: any) => item.Name === 'PhoneNumber'
      )?.Value
      const transactionDate = metadata.find(
        (item: any) => item.Name === 'TransactionDate'
      )?.Value

      // Find payment by checkout request ID
      const payment = await prisma.payment.findFirst({
        where: {
          mpesaRequestId: CheckoutRequestID,
        },
        include: {
          order: {
            include: {
              user: true,
            },
          },
        },
      })

      if (payment) {
        // Update payment status
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'COMPLETED',
            paymentReference: mpesaReceiptNumber,
            metadata: {
              amount,
              phoneNumber,
              transactionDate,
            },
          },
        })

        // Update order payment status
        await prisma.order.update({
          where: { id: payment.orderId },
          data: {
            paymentStatus: 'COMPLETED',
            paymentReference: mpesaReceiptNumber,
            status: 'CONFIRMED',
          },
        })

        // Send confirmation email
        if (payment.order.user.email) {
          try {
            await sendPaymentConfirmationEmail(
              payment.order.user.email,
              payment.order.orderNumber,
              payment.amount
            )
          } catch (error) {
            console.error('Email send error:', error)
          }
        }
      }
    } else {
      // Payment failed
      const payment = await prisma.payment.findFirst({
        where: {
          mpesaRequestId: CheckoutRequestID,
        },
      })

      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'FAILED',
            metadata: {
              error: ResultDesc,
            },
          },
        })
      }
    }

    return NextResponse.json({ message: 'Webhook processed' })
  } catch (error) {
    console.error('M-Pesa webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

