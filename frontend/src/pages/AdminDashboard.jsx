import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'

const AdminDashboard = () => {
    const nav = useNavigate()
    const token = localStorage.getItem("auth-token")

    const [schemes, setScheme] = useState([])
    const [applications, setApplications] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState('schemes') // 'schemes' or 'applications'

    const [formdata, setFormdata] = useState({
        name: "",
        description: "",
        state: "",
        benefits: "",
        criteria: {
            min_age: "",
            max_age: "",
            category: "",
            education_level: ""
        },
        documents_required: ""
    })

    useEffect(() => {
        if (!token) {
            nav("/login")
            return
        }

        const decode = jwtDecode(token)
        if (decode.user.role != "admin") {
            nav("/")
            return
        }

        fetchSchemes()
        fetchApplications()

    }, [token])

    const fetchSchemes = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/vtps/schemes")
            const data = await res.json()
            setScheme(data)

        } catch (error) {
            console.log(error)
        }
    }

    const fetchApplications = async () => {
        try {
            const res = await fetch("http://localhost:5000/api/vtps/all-applications", {
                headers: {
                    "auth-token": token
                }
            })
            const data = await res.json()
            setApplications(data)
            setLoading(false)

        } catch (error) {
            console.log(error)
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target

        if (name in formdata.criteria) {
            setFormdata({
                ...formdata,
                criteria: {
                    ...formdata.criteria,
                    [name]: value
                }
            })
        } else {
            setFormdata({ ...formdata, [name]: value })
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        const formattedData = {
            ...formdata,
            criteria: {
                min_age: Number(formdata.criteria.min_age),
                max_age: Number(formdata.criteria.max_age),
                category: formdata.criteria.category.split(","),
                education_level: formdata.criteria.education_level.split(",")
            },
            documents_required: formdata.documents_required.split(",")
        }

        try {
            const res = await fetch("http://localhost:5000/api/vtps/schemes", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "auth-token": token
                },
                body: JSON.stringify(formattedData)
            })

            const data = await res.json()

            if (res.ok) {
                alert("Scheme Added Successfully")
                fetchSchemes()
            } else {
                alert(data.message || "Error adding scheme")
            }
        } catch (error) {
            console.log(error)
        }
    }

    const deleteScheme = async (id) => {
        try {
            await fetch(`http://localhost:5000/api/vtps/schemes/${id}`, {
                method: "DELETE",
                headers: {
                    "auth-token": token
                }
            })

            fetchSchemes()

        } catch (error) {
            return res.json({ error: error.message })
        }
    }

    const updateApplicationStatus = async (id, status) => {
        try {
            const res = await fetch(`http://localhost:5000/api/vtps/application/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "auth-token": token
                },
                body: JSON.stringify({ status })
            })

            if (res.ok) {
                alert(`Application ${status} successfully`)
                fetchApplications()
            }
        } catch (error) {
            console.log(error)
        }
    }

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

    if (loading) return <p>Loading...</p>

    return (
        <div className="min-h-screen bg-linear-to-br from-gray-50 to-blue-50 py-10 px-4">
            <div className="max-w-6xl mx-auto space-y-10">
                <div className="text-3xl font-semibold text-gray-800">
                    <h2>Admin Dashboard</h2>
                </div>

                {/* Tab Navigation */}
                <div className="flex gap-4 border-b">
                    <button
                        onClick={() => setActiveTab('schemes')}
                        className={`px-4 py-2 font-medium transition ${activeTab === 'schemes'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Manage Schemes
                    </button>
                    <button
                        onClick={() => setActiveTab('applications')}
                        className={`px-4 py-2 font-medium transition ${activeTab === 'applications'
                            ? 'text-blue-600 border-b-2 border-blue-600'
                            : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        View Applications
                    </button>
                </div>

                {/* Schemes Tab */}
                {activeTab === 'schemes' && (
                    <>
                        <div className="bg-white shadow-lg rounded-2xl p-8">
                            <h3 className="text-xl font-semibold text-gray-700 mb-6">Add New Scheme</h3>

                            <form action="" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                <input name="name" placeholder="Scheme Name" onChange={handleChange} required className="input-style" />

                                <input name="state" placeholder="State" onChange={handleChange} required className="input-style" />

                                <textarea name="description" placeholder="Scheme Decrption" onChange={handleChange} required className="input-style md:col-span-2" />

                                <textarea name="benefits" placeholder="Benefits" onChange={handleChange} required className="input-style md:col-span-2" />

                                <div className="md:col-span-2 border-t pt-6">

                                    <h4 className="text-lg font-medium text-gray-700 mb-4">Criteria</h4>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                        <input name="min_age" placeholder="Min Age" onChange={handleChange} className="input-style" />

                                        <input name="max_age" placeholder="Max Age" onChange={handleChange} className="input-style" />

                                        <input name="category" placeholder="Category (comma separated)" onChange={handleChange} className="input-style" />

                                        <input name="educational_level" placeholder="Education Level (comma separated)" onChange={handleChange} className="input-style" />

                                        <input name="documents_required" placeholder="Documents (comma separated)" onChange={handleChange} className="input-style md:col-span-2" />

                                    </div>
                                </div>
                                <button type='submit' className="md:col-span-2 bg-blue-600 text-white py-3 rounded-xl font-medium hover:bg-blue-700 transition">Add Scheme</button>
                            </form>
                            <hr />
                        </div>

                        <div className='bg-white shadow-lg rounded-2xl p-8'>
                            <h3 className="text-xl font-semibold text-gray-700 mb-6">All Schemes</h3>
                            {schemes.length === 0 ? (
                                <p className="text-gray-500">No Schemes Available</p>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                    {schemes.map((scheme) => (
                                        <div key={scheme._id} className="border rounded-xl p-6 hover:shadow-md transition">
                                            <h4 className="text-lg font-semibold text-gray-800 mb-2">
                                                {scheme.name}
                                            </h4>

                                            <p className="text-sm text-gray-600 mb-2">
                                                <b>State:</b> {scheme.state}
                                            </p>

                                            <ul className="text-sm text-gray-600 list-disc ml-5 space-y-1">
                                                {Array.isArray(scheme.benefits)
                                                    ? scheme.benefits.slice(0, 3).map((b, index) => (
                                                        <li key={index}>{b}</li>
                                                    ))
                                                    : <li>{scheme.benefits}</li>}
                                            </ul>

                                            <button onClick={() => deleteScheme(scheme._id)} className="mt-4 w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition">
                                                Delete Scheme
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </>
                )}

                {/* Applications Tab */}
                {activeTab === 'applications' && (
                    <div className="bg-white shadow-lg rounded-2xl p-8">
                        <h3 className="text-xl font-semibold text-gray-700 mb-6">All Applications</h3>

                        {applications.length === 0 ? (
                            <p className="text-gray-500">No Applications yet</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b">
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">User Name</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Email</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Scheme</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Status</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Applied Date</th>
                                            <th className="text-left py-3 px-4 text-gray-600 font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {applications.map((app) => (
                                            <tr key={app._id} className="border-b hover:bg-gray-50">
                                                <td className="py-3 px-4">
                                                    {app.user?.name || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4 text-sm text-gray-600">
                                                    {app.user?.email || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4">
                                                    {app.scheme?.name || 'N/A'}
                                                </td>
                                                <td className="py-3 px-4">
                                                    {getStatusBadge(app.status)}
                                                </td>
                                                <td className="py-3 px-4 text-sm text-gray-600">
                                                    {new Date(app.createdAt).toLocaleDateString('en-IN', {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric'
                                                    })}
                                                </td>
                                                <td className="py-3 px-4">
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() => updateApplicationStatus(app._id, 'Approved')}
                                                            className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 transition"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => updateApplicationStatus(app._id, 'Rejected')}
                                                            className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600 transition"
                                                        >
                                                            Reject
                                                        </button>
                                                        <button
                                                            onClick={() => updateApplicationStatus(app._id, 'Under Review')}
                                                            className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600 transition"
                                                        >
                                                            Under Review
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default AdminDashboard

