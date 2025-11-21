'use client'

import { useSession } from 'next-auth/react'
import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

export default function AdminPage() {
  const { data: session } = useSession()
  const router = useRouter()

  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await fetch('/api/admin/stats')
      if (!res.ok) throw new Error('Failed to fetch stats')
      return res.json()
    },
  })

  if (!session || (session.user as any)?.role !== 'ADMIN') {
    router.push('/unauthorized')
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

        {isLoading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Total Users</h3>
              <p className="text-3xl font-bold text-green-600">
                {stats?.users?.total || 0}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                {stats?.users?.farmers || 0} Farmers • {stats?.users?.buyers || 0}{' '}
                Buyers
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Products</h3>
              <p className="text-3xl font-bold text-green-600">
                {stats?.products?.total || 0}
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Orders</h3>
              <p className="text-3xl font-bold text-green-600">
                {stats?.orders?.total || 0}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                {stats?.orders?.pending || 0} Pending
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Revenue</h3>
              <p className="text-3xl font-bold text-green-600">
                KES {stats?.revenue?.total?.toFixed(2) || '0.00'}
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Marketplace</h3>
              <p className="text-3xl font-bold text-green-600">
                {stats?.marketplace?.activeListings || 0}
              </p>
              <p className="text-sm text-gray-500 mt-2">Active Listings</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

