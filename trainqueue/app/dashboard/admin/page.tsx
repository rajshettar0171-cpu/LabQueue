'use client'

import { useEffect, useState } from 'react'
import { Toast } from '@/components/ui/Toast'

interface Workstation {
    id: string
    name: string
    specs: { cpu: string; gpu: string; ram: string }
    status: string
    timeoutMinutes: number
    checkpointIntervalEpochs: number
}

export default function AdminPage() {
    const [workstations, setWorkstations] = useState<Workstation[]>([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

    const [formData, setFormData] = useState({
        name: '',
        cpu: '',
        gpu: '',
        ram: '',
        timeoutMinutes: 480,
        checkpointIntervalEpochs: 5
    })

    const fetchWorkstations = async () => {
        try {
            const res = await fetch('/api/workstations')
            if (!res.ok) throw new Error('Failed to fetch')
            const data = await res.json()
            setWorkstations(data.workstations)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchWorkstations()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const res = await fetch('/api/workstations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    specs: {
                        cpu: formData.cpu,
                        gpu: formData.gpu,
                        ram: formData.ram
                    },
                    timeoutMinutes: formData.timeoutMinutes,
                    checkpointIntervalEpochs: formData.checkpointIntervalEpochs
                })
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Failed to create workstation')
            }

            setToast({ message: 'Workstation created successfully!', type: 'success' })
            setShowForm(false)
            setFormData({ name: '', cpu: '', gpu: '', ram: '', timeoutMinutes: 480, checkpointIntervalEpochs: 5 })
            fetchWorkstations()
        } catch (err) {
            setToast({
                message: err instanceof Error ? err.message : 'Failed to create workstation',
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

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">Manage workstations and system settings</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                >
                    {showForm ? 'Cancel' : 'Add Workstation'}
                </button>
            </div>

            {/* Create Workstation Form */}
            {showForm && (
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add New Workstation</h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Workstation Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                                placeholder="GPU-Station-04"
                            />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    CPU *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.cpu}
                                    onChange={(e) => setFormData({ ...formData, cpu: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="Intel Xeon E5-2690"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    GPU *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.gpu}
                                    onChange={(e) => setFormData({ ...formData, gpu: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="NVIDIA RTX 4090 24GB"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    RAM *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.ram}
                                    onChange={(e) => setFormData({ ...formData, ram: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                                    placeholder="128GB DDR4"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Timeout (minutes)
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="30"
                                    value={formData.timeoutMinutes}
                                    onChange={(e) => setFormData({ ...formData, timeoutMinutes: parseInt(e.target.value) })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Checkpoint Interval (epochs)
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    value={formData.checkpointIntervalEpochs}
                                    onChange={(e) => setFormData({ ...formData, checkpointIntervalEpochs: parseInt(e.target.value) })}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-2 px-4 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
                        >
                            Create Workstation
                        </button>
                    </form>
                </div>
            )}

            {/* Workstations List */}
            <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                    Workstations ({workstations.length})
                </h2>

                <div className="grid gap-4">
                    {workstations.map((ws) => (
                        <div key={ws.id} className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <div className="flex items-center space-x-3 mb-3">
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{ws.name}</h3>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${ws.status === 'AVAILABLE' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                                ws.status === 'IN_USE' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                                                    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                            }`}>
                                            {ws.status.replace('_', ' ')}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">CPU</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{ws.specs.cpu}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">GPU</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{ws.specs.gpu}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">RAM</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{ws.specs.ram}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Timeout</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{ws.timeoutMinutes}min</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500 dark:text-gray-400">Checkpoint Interval</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{ws.checkpointIntervalEpochs} epochs</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {workstations.length === 0 && !showForm && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
                        <p className="text-gray-500 dark:text-gray-400 mb-4">No workstations configured</p>
                        <button
                            onClick={() => setShowForm(true)}
                            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
                        >
                            Add First Workstation
                        </button>
                    </div>
                )}
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </div>
    )
}
