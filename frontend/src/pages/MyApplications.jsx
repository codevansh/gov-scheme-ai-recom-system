import React, { useEffect, useState } from 'react'

const MyApplications = () => {

    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchApplications = async () => {
            const token = localStorage.getItem("auth-token")

            const res = await fetch(
                "http://localhost:5000/api/vtps/my-applications", {
                headers: {
                    "auth-token": token
                }
            })

            const data = await res.json()
            setApplications(data)
            setLoading(false)
        }

        fetchApplications()
    }, [])

    // Helper function to get status badge styles
    const getStatusBadge = (status) => {
        const statusStyles = {
            'pending': 'bg-yellow-100 text-yellow-800 border-yellow-300',
            'approved': 'bg-green-100 text-green-800 border-green-300',
            'rejected': 'bg-red-100 text-red-800 border-red-300',
            'under review': 'bg-blue-100 text-blue-800 border-blue-300'
        }
        
        const defaultStyle = 'bg-gray-100 text-gray-800 border-gray-300'
        const style = statusStyles[status?.toLowerCase()] || defaultStyle
        
        return (
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${style}`}>
                {status?.toUpperCase() || 'PENDING'}
            </span>
        )
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
                <p className="text-gray-500">Loading applications...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-3xl mx-auto bg-white shadow rounded-xl p-6">
                <h2 className="text-xl font-semibold mb-6">
                    My Applications
                </h2>
                
                {applications.length === 0 ? (
                    <div className="text-center py-8">
                        <p className="text-gray-500 mb-4">No applications submitted yet</p>
                        <button 
                            onClick={() => window.location.href = '/'} 
                            className="text-blue-600 hover:underline"
                        >
                            Browse Schemes
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {applications.map((app) => (
                            <div
                                key={app._id}
                                className="border rounded-lg p-4 hover:shadow-md transition"
                            >
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-lg text-gray-800">
                                            {app.scheme?.name || 'Scheme'}
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Applied: {new Date(app.createdAt).toLocaleDateString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                    <div>
                                        {getStatusBadge(app.status)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}


export default MyApplications

