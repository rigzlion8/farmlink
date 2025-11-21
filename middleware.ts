import { NextResponse } from 'next/server'
import { auth } from '@/auth'

const PROTECTED_PATHS = ['/dashboard', '/orders', '/products', '/marketplace', '/admin']

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session = req.auth
  const userRole = (session?.user as any)?.role

  if (pathname.startsWith('/admin') && userRole !== 'ADMIN') {
    return NextResponse.redirect(new URL('/unauthorized', req.url))
  }

  if (PROTECTED_PATHS.some((route) => pathname.startsWith(route)) && !session) {
    return NextResponse.redirect(new URL('/auth/signin', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/orders/:path*',
    '/products/:path*',
    '/marketplace/:path*',
    '/admin/:path*',
  ],
}

