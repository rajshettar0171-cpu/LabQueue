import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/db'
import { createSafeRoute } from '@/lib/error-handler'
import { withAuth, withAdminAuth } from '@/lib/auth-middleware'
import { createAuditLog } from '@/lib/audit'

const workstationSchema = z.object({
    name: z.string().min(1),
    specs: z.object({
        cpu: z.string(),
        gpu: z.string(),
        ram: z.string()
    }),
    timeoutMinutes: z.number().min(30).optional(),
    checkpointIntervalEpochs: z.number().min(1).optional()
})

// GET /api/workstations - List all workstations
export const GET = createSafeRoute(async (request: NextRequest) => {
    const workstations = await prisma.workstation.findMany({
        where: { deletedAt: null },
        select: {
            id: true,
            name: true,
            specs: true,
            status: true,
            maxSessions: true,
            timeoutMinutes: true,
            checkpointIntervalEpochs: true,
            bookings: {
                where: { status: 'ACTIVE' },
                select: {
                    id: true,
                    user: {
                        select: {
                            username: true
                        }
                    }
                }
            }
        },
        orderBy: { name: 'asc' }
    })

    return NextResponse.json({ workstations })
})

// POST /api/workstations - Create workstation (Admin only)
export const POST = createSafeRoute(async (request: NextRequest) => {
    return withAdminAuth(request, async (req, userId) => {
        const body = await req.json()
        const data = workstationSchema.parse(body)

        const workstation = await prisma.workstation.create({
            data: {
                name: data.name,
                specs: data.specs,
                timeoutMinutes: data.timeoutMinutes || 480,
                checkpointIntervalEpochs: data.checkpointIntervalEpochs || 5
            }
        })

        await createAuditLog({
            userId,
            action: 'WORKSTATION_CREATED',
            entityType: 'Workstation',
            entityId: workstation.id,
            details: { name: workstation.name }
        })

        return NextResponse.json({ workstation }, { status: 201 })
    })
})
