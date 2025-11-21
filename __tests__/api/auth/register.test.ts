import { POST } from '@/app/api/auth/register/route'
import { NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}))

describe('/api/auth/register', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should register a new user successfully', async () => {
    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)
    ;(prisma.user.create as jest.Mock).mockResolvedValue({
      id: '123',
      phone: '254700000000',
      name: 'Test User',
      email: 'test@example.com',
      role: 'FARMER',
      createdAt: new Date(),
    })

    const req = new NextRequest('http://localhost/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        phone: '254700000000',
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        role: 'FARMER',
      }),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(201)
    expect(data.message).toBe('User registered successfully')
    expect(data.user).toBeDefined()
  })

  it('should return error if user already exists', async () => {
    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: '123',
      phone: '254700000000',
    })

    const req = new NextRequest('http://localhost/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        phone: '254700000000',
        name: 'Test User',
        password: 'password123',
      }),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toContain('already exists')
  })

  it('should validate required fields', async () => {
    const req = new NextRequest('http://localhost/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test User',
        // Missing phone
      }),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Validation error')
  })
})

