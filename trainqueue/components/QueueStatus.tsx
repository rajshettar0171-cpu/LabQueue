'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'

interface Booking {
    id: string
    status: string
    position: number | null
    workstation: { name: string }
    sessionStart: string | null
}

export function QueueStatus() {
    const { data: session } = useSession()
    const [booking, setBooking] = useState<Booking | null>(null)
    const [loading, setLoading] = useState(true)

    const fetchMyBooking = async () => {
        try {
            const res = await fetch('/api/queue')
            if (!res.ok) return

            const data = await res.json()
            const myBooking = data.bookings.find((b: Booking) => b.status === 'ACTIVE' || b.status === 'QUEUED')
            setBooking(myBooking || null)
        } catch (err) {
            console.error('Failed to fetch booking:', err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchMyBooking()
        const interval = setInterval(fetchMyBooking, 5000)
        return () => clearInterval(interval)
    }, [])

    const handleRelease = async () => {
        if (!booking) return

        try {
            const res = await fetch(`/api/queue/${booking.id}/release`, {
                method: 'POST'
            })

            if (res.ok) {
                setBooking(null)
                window.location.reload()
            }
        } catch (err) {
            console.error('Failed to release:', err)
        }
    }

    if (loading || !booking) return null

    return (
        <div className={`rounded-lg border-2 p-4 ${booking.status === 'ACTIVE'
                ? 'bg-green-50 border-green-500 dark:bg-green-900/20 dark:border-green-700'
                : 'bg-yellow-50 border-yellow-500 dark:bg-yellow-900/20 dark:border-yellow-700'
            }`}>
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    {booking.status === 'ACTIVE' ? (
                        <>
                            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
                            <div>
                                <p className="font-semibold text-green-900 dark:text-green-200">Active Session</p>
                                <p className="text-sm text-green-700 dark:text-green-300">
                                    Workstation: {booking.workstation.name}
                                </p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                            <div>
                                <p className="font-semibold text-yellow-900 dark:text-yellow-200">In Queue</p>
                                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                                    Position: #{booking.position} • Workstation: {booking.workstation.name}
                                </p>
                            </div>
                        </>
                    )}
                </div>

                {booking.status === 'ACTIVE' && (
                    <button
                        onClick={handleRelease}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                    >
                        Release Workstation
                    </button>
                )}
            </div>
        </div>
    )
}
