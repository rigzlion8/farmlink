'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import Link from 'next/link'

export default function ProductDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const { data: session } = useSession()
  const router = useRouter()
  const queryClient = useQueryClient()
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', params.id],
    queryFn: async () => {
      const res = await fetch(`/api/products/${params.id}`)
      if (!res.ok) throw new Error('Product not found')
      return res.json()
    },
  })

  const createOrderMutation = useMutation({
    mutationFn: async (items: Array<{ productId: string; quantity: number }>) => {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      })
      if (!res.ok) throw new Error('Failed to create order')
      return res.json()
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      router.push(`/orders/${order.id}`)
    },
  })

  const handleAddToCart = async () => {
    if (!session) {
      router.push('/auth/signin')
      return
    }

    if (quantity > product.stock) {
      alert('Insufficient stock')
      return
    }

    setAddingToCart(true)
    try {
      await createOrderMutation.mutateAsync([
        { productId: product.id, quantity },
      ])
    } catch (error) {
      alert('Failed to create order')
    } finally {
      setAddingToCart(false)
    }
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

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Product not found</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div>
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="w-full rounded-lg shadow-md"
              />
            ) : (
              <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                <span className="text-gray-400">No image</span>
              </div>
            )}
          </div>

          {/* Product Details */}
          <div>
            <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
            <p className="text-gray-600 mb-4">{product.description}</p>

            <div className="mb-4">
              <span className="text-2xl font-bold text-green-600">
                KES {product.price.toFixed(2)}
              </span>
              <span className="text-gray-500 ml-2">per {product.unit}</span>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600">
                Stock: <span className="font-semibold">{product.stock}</span>
              </p>
              <p className="text-sm text-gray-600">
                Category: <span className="font-semibold">{product.category}</span>
              </p>
            </div>

            <div className="mb-4">
              <p className="font-semibold mb-2">Farmer Information</p>
              <p className="text-sm text-gray-600">
                {product.farmer.name} • {product.farmer.county}
              </p>
              {product.farmer.location && (
                <p className="text-sm text-gray-600">{product.farmer.location}</p>
              )}
            </div>

            {/* Order Form */}
            {product.stock > 0 ? (
              <div className="border-t pt-4">
                <div className="flex items-center gap-4 mb-4">
                  <label htmlFor="quantity" className="font-semibold">
                    Quantity:
                  </label>
                  <input
                    id="quantity"
                    type="number"
                    min="1"
                    max={product.stock}
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                    className="border border-gray-300 rounded px-3 py-2 w-20"
                  />
                  <span className="text-gray-600">{product.unit}</span>
                </div>

                <div className="mb-4">
                  <p className="text-lg font-semibold">
                    Total: KES {(product.price * quantity).toFixed(2)}
                  </p>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={addingToCart || quantity > product.stock}
                  className="w-full bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {addingToCart ? 'Processing...' : 'Order Now'}
                </button>
              </div>
            ) : (
              <div className="border-t pt-4">
                <p className="text-red-600 font-semibold">Out of Stock</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

