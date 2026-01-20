import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { createSafeRoute } from '@/lib/error-handler'
import { withAuth } from '@/lib/auth-middleware'
import { format, formatDuration, intervalToDuration } from 'date-fns'

// GET /api/history - Get user's session history
export const GET = createSafeRoute(async (request: NextRequest) => {
    return withAuth(request, async (req, userId) => {
        const { searchParams } = new URL(req.url)
        const limit = parseInt(searchParams.get('limit') || '50')
        const offset = parseInt(searchParams.get('offset') || '0')

        const sessions = await prisma.trainingSession.findMany({
            where: {
                userId,
                status: 'COMPLETED'
            },
            include: {
                project: {
                    select: {
                        projectName: true
                    }
                },
                workstation: {
                    select: {
                        name: true
                    }
                },
                checkpoints: {
                    select: {
                        id: true,
                        epochNumber: true,
                        createdAt: true
                    }
                }
            },
            orderBy: { startTime: 'desc' },
            take: limit,
            skip: offset
        })

        const formatted = sessions.map(session => {
            const duration = session.endTime
                ? intervalToDuration({ start: session.startTime, end: session.endTime })
                : null

            return {
                id: session.id,
                date: format(session.startTime, 'PPpp'),
                project: session.project.projectName,
                workstation: session.workstation.name,
                duration: duration ? formatDuration(duration) : 'N/A',
                epochs: session.epochsCompleted,
                checkpoints: session.checkpointsSaved,
                status: session.status
            }
        })

        return NextResponse.json({
            sessions: formatted,
            total: await prisma.trainingSession.count({
                where: { userId, status: 'COMPLETED' }
            })
        })
    })
})
