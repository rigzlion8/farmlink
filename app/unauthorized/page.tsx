import Link from 'next/link'
import Navbar from '@/components/Navbar'

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Unauthorized</h1>
          <p className="text-gray-600 mb-4">
            You don't have permission to access this page.
          </p>
          <Link
            href="/"
            className="text-green-600 hover:underline"
          >
            Go back home
          </Link>
        </div>
      </div>
    </div>
  )
}

