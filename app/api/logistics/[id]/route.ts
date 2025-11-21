import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateTaskSchema = z.object({
  assignedToId: z.string().optional(),
  status: z
    .enum(['PENDING', 'ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'])
    .optional(),
  estimatedDelivery: z.string().datetime().optional(),
  actualDelivery: z.string().datetime().optional(),
})

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const data = updateTaskSchema.parse(body)

    const task = await prisma.logisticsTask.findUnique({
      where: { id: params.id },
    })

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    const user = await prisma.user.findUnique({
      where: { id: (session.user as any).id },
    })

    // Only admin or assigned logistics can update
    if (
      user?.role !== 'ADMIN' &&
      task.assignedToId !== user?.id &&
      task.createdById !== user?.id
    ) {
      return NextResponse.json(
        { error: 'You do not have permission to update this task' },
        { status: 403 }
      )
    }

    const updateData: any = { ...data }
    if (data.estimatedDelivery) {
      updateData.estimatedDelivery = new Date(data.estimatedDelivery)
    }
    if (data.actualDelivery) {
      updateData.actualDelivery = new Date(data.actualDelivery)
    }

    const updatedTask = await prisma.logisticsTask.update({
      where: { id: params.id },
      data: updateData,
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

    return NextResponse.json(updatedTask)
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Update logistics task error:', error)
    return NextResponse.json(
      { error: 'Failed to update logistics task' },
      { status: 500 }
    )
  }
}

