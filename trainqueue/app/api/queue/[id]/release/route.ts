import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { createSafeRoute } from '@/lib/error-handler'
import { withAuth } from '@/lib/auth-middleware'
import { createAuditLog } from '@/lib/audit'
import { triggerPusherEvent, PUSHER_EVENTS } from '@/lib/pusher'

// POST /api/queue/[id]/release - Release workstation
export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    return createSafeRoute(async () => {
        return withAuth(request, async (req, userId) => {
            const booking = await prisma.booking.findUnique({
                where: { id: params.id },
                include: { workstation: true }
            })

            if (!booking) {
                return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
            }

            if (booking.userId !== userId) {
                return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
            }

            if (booking.status !== 'ACTIVE') {
                return NextResponse.json({ error: 'Booking is not active' }, { status: 400 })
            }

            // Mark booking as completed
            await prisma.booking.update({
                where: { id: params.id },
                data: {
                    status: 'COMPLETED',
                    sessionEnd: new Date()
                }
            })

            // Check for next in queue
            const nextInQueue = await prisma.booking.findFirst({
                where: {
                    workstationId: booking.workstationId,
                    status: 'QUEUED'
                },
                orderBy: { createdAt: 'asc' }
            })

            if (nextInQueue) {
                // Activate next booking
                await prisma.booking.update({
                    where: { id: nextInQueue.id },
                    data: {
                        status: 'ACTIVE',
                        sessionStart: new Date(),
                        position: null
                    }
                })

                // Notify user
                await triggerPusherEvent(
                    `user-${nextInQueue.userId}`,
                    PUSHER_EVENTS.WORKSTATION_AVAILABLE,
                    { workstationId: booking.workstationId }
                )

                // Update queue positions
                const remaining = await prisma.booking.findMany({
                    where: {
                        workstationId: booking.workstationId,
                        status: 'QUEUED'
                    },
                    orderBy: { createdAt: 'asc' }
                })

                for (let i = 0; i < remaining.length; i++) {
                    await prisma.booking.update({
                        where: { id: remaining[i].id },
                        data: { position: i + 1 }
                    })
                }

                // Trigger queue update
                await triggerPusherEvent(
                    `workstation-${booking.workstationId}`,
                    PUSHER_EVENTS.QUEUE_UPDATE,
                    { type: 'release' }
                )
            } else {
                // No one in queue, mark workstation as available
                await prisma.workstation.update({
                    where: { id: booking.workstationId },
                    data: { status: 'AVAILABLE' }
                })
            }

            await createAuditLog({
                userId,
                action: 'WORKSTATION_RELEASED',
                entityType: 'Booking',
                entityId: booking.id,
                details: { workstationId: booking.workstationId }
            })

            return NextResponse.json({ message: 'Workstation released successfully' })
        })
    })()
}
