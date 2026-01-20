import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { logWarn } from './logger'

export async function withAuth(
    request: NextRequest,
    handler: (request: NextRequest, userId: string) => Promise<NextResponse>
) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })

    if (!token || !token.id) {
        logWarn('Unauthorized API access attempt')
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return handler(request, token.id as string)
}

export async function withAdminAuth(
    request: NextRequest,
    handler: (request: NextRequest, userId: string) => Promise<NextResponse>
) {
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })

    if (!token || !token.id) {
        logWarn('Unauthorized API access attempt')
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (token.role !== 'ADMIN') {
        logWarn('Forbidden: Non-admin tried to access admin route', { userId: token.id })
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return handler(request, token.id as string)
}
