'use client'

import { useQuery, useMutation } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const { data: session } = useSession()
  const router = useRouter()
  const [phoneNumber, setPhoneNumber] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'MPESA' | 'PAYSTACK'>('MPESA')

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', params.id],
    queryFn: async () => {
      const res = await fetch(`/api/orders/${params.id}`)
      if (!res.ok) throw new Error('Order not found')
      return res.json()
    },
  })

  const payMutation = useMutation({
    mutationFn: async (data: { paymentMethod: string; phoneNumber?: string }) => {
      const res = await fetch(`/api/orders/${params.id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || 'Payment failed')
      }
      return res.json()
    },
    onSuccess: (data) => {
      if (data.authorizationUrl) {
        // Paystack - redirect to payment page
        window.location.href = data.authorizationUrl
      } else {
        // M-Pesa - show success message
        alert('Payment initiated! Check your phone to complete the payment.')
        router.refresh()
      }
    },
  })

  const handlePay = () => {
    if (!phoneNumber && paymentMethod === 'MPESA') {
      alert('Please enter your phone number')
      return
    }

    payMutation.mutate({
      paymentMethod,
      phoneNumber: paymentMethod === 'MPESA' ? phoneNumber : undefined,
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Order not found</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Order Details</h1>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-sm text-gray-600">Order Number</p>
              <p className="text-lg font-semibold">{order.orderNumber}</p>
            </div>
            <span
              className={`px-3 py-1 rounded text-sm ${
                order.status === 'DELIVERED'
                  ? 'bg-green-100 text-green-800'
                  : order.status === 'PENDING'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {order.status}
            </span>
          </div>

          <div className="border-t pt-4">
            <h2 className="font-semibold mb-2">Order Items</h2>
            {order.items?.map((item: any) => (
              <div key={item.id} className="flex justify-between py-2">
                <div>
                  <p className="font-medium">{item.product.name}</p>
                  <p className="text-sm text-gray-600">
                    {item.quantity} x KES {item.price.toFixed(2)}
                  </p>
                </div>
                <p className="font-semibold">
                  KES {item.subtotal.toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 mt-4">
            <div className="flex justify-between text-lg font-bold">
              <span>Total Amount</span>
              <span className="text-green-600">
                KES {order.totalAmount.toFixed(2)}
              </span>
            </div>
          </div>

          {order.paymentStatus !== 'COMPLETED' && (
            <div className="border-t pt-4 mt-4">
              <h2 className="font-semibold mb-4">Payment</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as 'MPESA' | 'PAYSTACK')
                    }
                    className="w-full border border-gray-300 rounded px-3 py-2"
                  >
                    <option value="MPESA">M-Pesa</option>
                    <option value="PAYSTACK">Paystack</option>
                  </select>
                </div>

                {paymentMethod === 'MPESA' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="254700000000"
                      className="w-full border border-gray-300 rounded px-3 py-2"
                    />
                  </div>
                )}

                <button
                  onClick={handlePay}
                  disabled={payMutation.isPending}
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {payMutation.isPending ? 'Processing...' : 'Pay Now'}
                </button>
              </div>
            </div>
          )}

          {order.paymentStatus === 'COMPLETED' && (
            <div className="border-t pt-4 mt-4">
              <p className="text-green-600 font-semibold">
                ✓ Payment Completed
              </p>
              {order.paymentReference && (
                <p className="text-sm text-gray-600 mt-1">
                  Reference: {order.paymentReference}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

