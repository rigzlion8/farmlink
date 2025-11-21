'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

export default function MarketplacePage() {
  const { data: session } = useSession()
  const [type, setType] = useState('')
  const [county, setCounty] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['marketplace', type, county],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (type) params.append('type', type)
      if (county) params.append('county', county)
      const res = await fetch(`/api/marketplace?${params}`)
      return res.json()
    },
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Marketplace</h1>
          {session && (
            <Link
              href="/marketplace/new"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Post Listing
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="mb-6 flex gap-4 flex-wrap">
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border border-gray-300 rounded px-4 py-2"
          >
            <option value="">All Types</option>
            <option value="SUPPLY">Supply</option>
            <option value="DEMAND">Demand</option>
          </select>
          <input
            type="text"
            placeholder="Filter by county..."
            value={county}
            onChange={(e) => setCounty(e.target.value)}
            className="border border-gray-300 rounded px-4 py-2"
          />
        </div>

        {/* Listings */}
        {isLoading ? (
          <div className="text-center py-12">Loading...</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {data?.listings?.map((listing: any) => (
              <div
                key={listing.id}
                className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${
                  listing.type === 'SUPPLY'
                    ? 'border-green-500'
                    : 'border-blue-500'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      listing.type === 'SUPPLY'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {listing.type}
                  </span>
                  <span
                    className={`px-2 py-1 rounded text-xs ${
                      listing.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {listing.status}
                  </span>
                </div>
                <h3 className="text-xl font-semibold mb-2">{listing.title}</h3>
                <p className="text-gray-600 mb-2">{listing.description}</p>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-semibold">
                    {listing.productName} - {listing.quantity} {listing.unit}
                  </span>
                  {listing.pricePerUnit && (
                    <span className="text-green-600">
                      KES {listing.pricePerUnit.toFixed(2)}/unit
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">
                  {listing.location && `${listing.location}, `}
                  {listing.county} • By {listing.user.name}
                </p>
                <Link
                  href={`/marketplace/${listing.id}`}
                  className="text-green-600 hover:underline text-sm mt-2 inline-block"
                >
                  View Details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

