'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const { data: orders } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await fetch('/api/orders?limit=5')
      const data = await res.json()
      return data.orders || []
    },
  })

  const { data: products } = useQuery({
    queryKey: ['my-products'],
    queryFn: async () => {
      const res = await fetch(`/api/products?farmerId=${(session?.user as any)?.id}`)
      const data = await res.json()
      return data.products || []
    },
    enabled: !!session,
  })

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    )
  }

  if (!session) {
    router.push('/auth/signin')
    return null
  }

  const user = session.user as any

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">Welcome!</h3>
            <p className="text-gray-600">{user.name || user.email}</p>
            <p className="text-sm text-gray-500 mt-2">Role: {user.role}</p>
          </div>

          {user.role === 'FARMER' && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">My Products</h3>
              <p className="text-3xl font-bold text-green-600">
                {products?.length || 0}
              </p>
              <Link
                href="/products/new"
                className="text-green-600 hover:underline text-sm mt-2 inline-block"
              >
                Add Product →
              </Link>
            </div>
          )}

          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-2">My Orders</h3>
            <p className="text-3xl font-bold text-green-600">
              {orders?.length || 0}
            </p>
            <Link
              href="/orders"
              className="text-green-600 hover:underline text-sm mt-2 inline-block"
            >
              View All →
            </Link>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Orders</h2>
          {orders && orders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Order Number</th>
                    <th className="text-left py-2">Amount</th>
                    <th className="text-left py-2">Status</th>
                    <th className="text-left py-2">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order: any) => (
                    <tr key={order.id} className="border-b">
                      <td className="py-2">
                        <Link
                          href={`/orders/${order.id}`}
                          className="text-green-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2">KES {order.totalAmount.toFixed(2)}</td>
                      <td className="py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            order.status === 'DELIVERED'
                              ? 'bg-green-100 text-green-800'
                              : order.status === 'PENDING'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-2">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500">No orders yet</p>
          )}
        </div>
      </div>
    </div>
  )
}

