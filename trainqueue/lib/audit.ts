import prisma from './db'
import { logInfo } from './logger'

export async function createAuditLog({
    userId,
    action,
    entityType,
    entityId,
    details,
    ipAddress,
    userAgent
}: {
    userId?: string
    action: string
    entityType?: string
    entityId?: string
    details?: any
    ipAddress?: string
    userAgent?: string
}) {
    try {
        await prisma.auditLog.create({
            data: {
                userId,
                action,
                entityType,
                entityId,
                details,
                ipAddress,
                userAgent
            }
        })

        logInfo('Audit log created', { action, entityType, entityId })
    } catch (error) {
        // Don't throw - logging should never break the app
        console.error('Failed to create audit log:', error)
    }
}
