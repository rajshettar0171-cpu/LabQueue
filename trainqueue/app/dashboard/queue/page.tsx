'use client'

import { useEffect, useState } from 'react'

interface QueueItem {
    id: string
    status: string
    position: number | null
    sessionStart: string | null
    user: { username: string; email: string }
    workstation: { name: string; status: string }
}

export default function QueuePage() {
    const [queue, setQueue] = useState<QueueItem[]>([])
    const [loading, setLoading] = useState(true)

    const fetchQueue = async () => {
        try {
            const res = await fetch('/api/queue')
            if (!res.ok) throw new Error('Failed to fetch queue')
            const data = await res.json()
            setQueue(data.bookings)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchQueue()
        const interval = setInterval(fetchQueue, 5000) // Refresh every 5s
        return () => clearInterval(interval)
    }, [])

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    const activeBookings = queue.filter(b => b.status === 'ACTIVE')
    const queuedBookings = queue.filter(b => b.status === 'QUEUED')

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Queue Status</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">Real-time workstation queue</p>
            </div>

            {/* Active Sessions */}
            <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    Active Sessions ({activeBookings.length})
                </h2>

                {activeBookings.length > 0 ? (
                    <div className="grid gap-4">
                        {activeBookings.map((booking) => (
                            <div key={booking.id} className="bg-white dark:bg-gray-800 rounded-lg border-2 border-green-500 p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white">{booking.workstation.name}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">{booking.user.username}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            Started: {new Date(booking.sessionStart!).toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
                        <p className="text-gray-500 dark:text-gray-400">No active sessions</p>
                    </div>
                )}
            </div>

            {/* Queued Bookings */}
            <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    Queue ({queuedBookings.length})
                </h2>

                {queuedBookings.length > 0 ? (
                    <div className="grid gap-3">
                        {queuedBookings.map((booking) => (
                            <div key={booking.id} className="bg-white dark:bg-gray-800 rounded-lg border border-yellow-500 p-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 font-bold text-sm">
                                            #{booking.position}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900 dark:text-white">{booking.workstation.name}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">{booking.user.username}</p>
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        Waiting...
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
                        <p className="text-gray-500 dark:text-gray-400">No one in queue</p>
                    </div>
                )}
            </div>
        </div>
    )
}
