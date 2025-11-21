import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPaystackWebhook } from '@/lib/paystack'
import { sendPaymentConfirmationEmail } from '@/lib/email'

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get('x-paystack-signature')
    const body = await req.text()

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 401 }
      )
    }

    // Verify webhook signature
    const isValid = verifyPaystackWebhook(body, signature)
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const data = JSON.parse(body)
    const { event, data: eventData } = data

    if (event === 'charge.success') {
      const { reference, amount, customer, metadata } = eventData

      // Find payment by reference
      const payment = await prisma.payment.findFirst({
        where: {
          paystackReference: reference,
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
            paymentReference: reference,
            metadata: {
              amount: amount / 100, // Convert from kobo
              customer,
              metadata,
            },
          },
        })

        // Update order payment status
        await prisma.order.update({
          where: { id: payment.orderId },
          data: {
            paymentStatus: 'COMPLETED',
            paymentReference: reference,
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
    }

    return NextResponse.json({ message: 'Webhook processed' })
  } catch (error) {
    console.error('Paystack webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

