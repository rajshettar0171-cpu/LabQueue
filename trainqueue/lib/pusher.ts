import Pusher from 'pusher'
import PusherClient from 'pusher-js'

// Server-side Pusher
export const pusherServer = new Pusher({
    appId: process.env.PUSHER_APP_ID!,
    key: process.env.NEXT_PUBLIC_PUSHER_KEY!,
    secret: process.env.PUSHER_SECRET!,
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    useTLS: true
})

// Client-side Pusher
export const getPusherClient = () => {
    return new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    })
}

// Event names
export const PUSHER_EVENTS = {
    QUEUE_UPDATE: 'queue:update',
    SESSION_STATUS: 'session:status',
    CHECKPOINT_REMINDER: 'checkpoint:reminder',
    WORKSTATION_AVAILABLE: 'workstation:available',
    ADMIN_ALERT: 'admin:alert'
} as const

// Helper to trigger events
export async function triggerPusherEvent(
    channel: string,
    event: string,
    data: any
) {
    try {
        await pusherServer.trigger(channel, event, data)
    } catch (error) {
        console.error('Failed to trigger Pusher event:', error)
    }
}
