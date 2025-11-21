import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const matchSchema = z.object({
  supplyListingId: z.string(),
  demandListingId: z.string(),
})

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { supplyListingId, demandListingId } = matchSchema.parse(body)

    // Verify listings exist and are active
    const [supply, demand] = await Promise.all([
      prisma.marketplaceListing.findUnique({
        where: { id: supplyListingId },
      }),
      prisma.marketplaceListing.findUnique({
        where: { id: demandListingId },
      }),
    ])

    if (!supply || !demand) {
      return NextResponse.json(
        { error: 'One or both listings not found' },
        { status: 404 }
      )
    }

    if (supply.type !== 'SUPPLY' || demand.type !== 'DEMAND') {
      return NextResponse.json(
        { error: 'Invalid listing types for matching' },
        { status: 400 }
      )
    }

    if (supply.status !== 'ACTIVE' || demand.status !== 'ACTIVE') {
      return NextResponse.json(
        { error: 'Listings must be active to match' },
        { status: 400 }
      )
    }

    // Update both listings to matched status
    await Promise.all([
      prisma.marketplaceListing.update({
        where: { id: supplyListingId },
        data: {
          status: 'MATCHED',
          matchedWith: demandListingId,
        },
      }),
      prisma.marketplaceListing.update({
        where: { id: demandListingId },
        data: {
          status: 'MATCHED',
          matchedWith: supplyListingId,
        },
      }),
    ])

    return NextResponse.json({
      message: 'Listings matched successfully',
      supplyListingId,
      demandListingId,
    })
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Match listings error:', error)
    return NextResponse.json(
      { error: 'Failed to match listings' },
      { status: 500 }
    )
  }
}

