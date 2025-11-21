import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { initiateSTKPush } from '@/lib/mpesa'
import { initializePayment } from '@/lib/paystack'
import { z } from 'zod'

const paymentSchema = z.object({
  paymentMethod: z.enum(['MPESA', 'PAYSTACK']),
  phoneNumber: z.string().optional(), // Required for M-Pesa
})

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const data = paymentSchema.parse(body)

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        user: true,
      },
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    if (order.userId !== (session.user as any).id) {
      return NextResponse.json(
        { error: 'You can only pay for your own orders' },
        { status: 403 }
      )
    }

    if (order.paymentStatus === 'COMPLETED') {
      return NextResponse.json(
        { error: 'Order already paid' },
        { status: 400 }
      )
    }

    const user = await prisma.user.findUnique({
      where: { id: (session.user as any).id },
    })

    if (data.paymentMethod === 'MPESA') {
      if (!data.phoneNumber) {
        return NextResponse.json(
          { error: 'Phone number required for M-Pesa' },
          { status: 400 }
        )
      }

      const result = await initiateSTKPush({
        phoneNumber: data.phoneNumber,
        amount: order.totalAmount,
        accountReference: order.orderNumber,
        transactionDesc: `Payment for order ${order.orderNumber}`,
      })

      // Create payment record
      const payment = await prisma.payment.create({
        data: {
          orderId: order.id,
          amount: order.totalAmount,
          paymentMethod: 'MPESA',
          mpesaRequestId: result.checkoutRequestID,
          status: 'PENDING',
        },
      })

      return NextResponse.json({
        message: 'M-Pesa payment initiated',
        checkoutRequestID: result.checkoutRequestID,
        customerMessage: result.customerMessage,
        paymentId: payment.id,
      })
    } else if (data.paymentMethod === 'PAYSTACK') {
      const reference = `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

      const result = await initializePayment({
        email: user?.email || `${user?.phone}@farmlink.com`,
        amount: order.totalAmount,
        reference,
        metadata: {
          orderId: order.id,
          orderNumber: order.orderNumber,
          userId: user?.id,
        },
      })

      // Create payment record
      const payment = await prisma.payment.create({
        data: {
          orderId: order.id,
          amount: order.totalAmount,
          paymentMethod: 'PAYSTACK',
          paystackReference: reference,
          status: 'PENDING',
        },
      })

      return NextResponse.json({
        authorizationUrl: result.authorizationUrl,
        reference: result.reference,
        paymentId: payment.id,
      })
    }

    return NextResponse.json(
      { error: 'Invalid payment method' },
      { status: 400 }
    )
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Payment initiation error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to initiate payment' },
      { status: 500 }
    )
  }
}

