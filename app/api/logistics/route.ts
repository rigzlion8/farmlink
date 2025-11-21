import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const taskSchema = z.object({
  orderId: z.string().optional(),
  assignedToId: z.string().optional(),
  pickupAddress: z.string().min(1),
  deliveryAddress: z.string().min(1),
  description: z.string().optional(),
  estimatedDelivery: z.string().datetime().optional(),
})

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const assignedToId = searchParams.get('assignedToId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const where: any = {}

    if (status) {
      where.status = status
    }

    // If user is logistics, show only their tasks
    const user = await prisma.user.findUnique({
      where: { id: (session.user as any).id },
    })

    if (user?.role === 'LOGISTICS') {
      where.assignedToId = user.id
    } else if (assignedToId) {
      where.assignedToId = assignedToId
    }

    const [tasks, total] = await Promise.all([
      prisma.logisticsTask.findMany({
        where,
        include: {
          assignedTo: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
          createdBy: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.logisticsTask.count({ where }),
    ])

    return NextResponse.json({
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('Get logistics tasks error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch logistics tasks' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const data = taskSchema.parse(body)

    const task = await prisma.logisticsTask.create({
      data: {
        ...data,
        createdById: (session.user as any).id,
        estimatedDelivery: data.estimatedDelivery
          ? new Date(data.estimatedDelivery)
          : undefined,
      },
      include: {
        assignedTo: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Create logistics task error:', error)
    return NextResponse.json(
      { error: 'Failed to create logistics task' },
      { status: 500 }
    )
  }
}

