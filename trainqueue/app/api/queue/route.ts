import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { createSafeRoute } from '@/lib/error-handler'
import { withAuth } from '@/lib/auth-middleware'
import { createAuditLog } from '@/lib/audit'
import { triggerPusherEvent, PUSHER_EVENTS } from '@/lib/pusher'

const bookingSchema = z.object({
    workstationId: z.string()
})

// GET /api/queue - Get current queue status
export const GET = createSafeRoute(async (request: NextRequest) => {
    const { searchParams } = new URL(request.url)
    const workstationId = searchParams.get('workstationId')

    const where = workstationId
        ? { workstationId, status: { in: ['QUEUED', 'ACTIVE'] } }
        : { status: { in: ['QUEUED', 'ACTIVE'] } }

    const bookings = await prisma.booking.findMany({
        where,
        include: {
            user: {
                select: {
                    id: true,
                    username: true,
                    email: true
                }
            },
            workstation: {
                select: {
                    id: true,
                    name: true,
                    status: true
                }
            }
        },
        orderBy: [
            { status: 'desc' }, // ACTIVE first
            { createdAt: 'asc' }  // Then by time
        ]
    })

    return NextResponse.json({ bookings })
})

// POST /api/queue - Request workstation booking
export const POST = createSafeRoute(async (request: NextRequest) => {
    return withAuth(request, async (req, userId) => {
        const body = await req.json()
        const { workstationId } = bookingSchema.parse(body)

        // Check if user already has an active/queued booking
        const existing = await prisma.booking.findFirst({
            where: {
                userId,
                status: { in: ['QUEUED', 'ACTIVE'] }
            }
        })

        if (existing) {
            return NextResponse.json(
                { error: 'You already have an active or queued booking' },
                { status: 400 }
            )
        }

        // Check workstation exists
        const workstation = await prisma.workstation.findUnique({
            where: { id: workstationId }
        })

        if (!workstation || workstation.status === 'MAINTENANCE') {
            return NextResponse.json(
                { error: 'Workstation not available' },
                { status: 400 }
            )
        }

        // Count current queue
        const queuedCount = await prisma.booking.count({
            where: {
                workstationId,
                status: 'QUEUED'
            }
        })

        // Check if workstation is available
        const activeBooking = await prisma.booking.findFirst({
            where: {
                workstationId,
                status: 'ACTIVE'
            }
        })

        const status = activeBooking ? 'QUEUED' : 'ACTIVE'
        const position = status === 'QUEUED' ? queuedCount + 1 : null

        const booking = await prisma.booking.create({
            data: {
                userId,
                workstationId,
                status,
                position,
                sessionStart: status === 'ACTIVE' ? new Date() : null
            },
            include: {
                workstation: {
                    select: { name: true, timeoutMinutes: true }
                }
            }
        })

        // Update workstation status
        if (status === 'ACTIVE') {
            await prisma.workstation.update({
                where: { id: workstationId },
                data: { status: 'IN_USE' }
            })
        }

        await createAuditLog({
            userId,
            action: 'BOOKING_CREATED',
            entityType: 'Booking',
            entityId: booking.id,
            details: { workstationId, status }
        })

        // Trigger real-time update
        await triggerPusherEvent(
            `workstation-${workstationId}`,
            PUSHER_EVENTS.QUEUE_UPDATE,
            { booking }
        )

        return NextResponse.json({ booking }, { status: 201 })
    })
})
