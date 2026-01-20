'use client'

import { useEffect, useState } from 'react'
import { WorkstationCard } from '@/components/WorkstationCard'
import { QueueStatus } from '@/components/QueueStatus'
import { Toast } from '@/components/ui/Toast'

interface Workstation {
    id: string
    name: string
    specs: { cpu: string; gpu: string; ram: string }
    status: 'AVAILABLE' | 'IN_USE' | 'MAINTENANCE'
    bookings: Array<{ id: string; user: { username: string } }>
}

export default function DashboardPage() {
    const [workstations, setWorkstations] = useState<Workstation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

    const fetchWorkstations = async () => {
        try {
            const res = await fetch('/api/workstations')
            if (!res.ok) throw new Error('Failed to fetch workstations')
            const data = await res.json()
            setWorkstations(data.workstations)
        } catch (err) {
            setError('Failed to load workstations')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchWorkstations()
        // Refresh every 10 seconds
        const interval = setInterval(fetchWorkstations, 10000)
        return () => clearInterval(interval)
    }, [])

    const handleBookWorkstation = async (workstationId: string) => {
        try {
            const res = await fetch('/api/queue', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ workstationId })
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Failed to book workstation')
            }

            const data = await res.json()
            setToast({
                message: data.booking.status === 'ACTIVE'
                    ? 'Workstation assigned!'
                    : `Added to queue at position ${data.booking.position}`,
                type: 'success'
            })

            fetchWorkstations()
        } catch (err) {
            setToast({
                message: err instanceof Error ? err.message : 'Failed to book workstation',
                type: 'error'
            })
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your workstation bookings</p>
                </div>
            </div>

            <QueueStatus />

            <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Available Workstations</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workstations.map((workstation) => (
                        <WorkstationCard
                            key={workstation.id}
                            workstation={workstation}
                            onBook={() => handleBookWorkstation(workstation.id)}
                        />
                    ))}
                </div>

                {workstations.length === 0 && (
                    <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                        <p className="text-gray-500 dark:text-gray-400">No workstations available</p>
                    </div>
                )}
            </div>

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </div>
    )
}
