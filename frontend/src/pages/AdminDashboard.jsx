import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE } from "../config/api"
import { INDIAN_STATES } from "../config/constants"

const AdminDashboard = () => {

    const navigate = useNavigate()

    const token = localStorage.getItem("auth-token")

    const [schemes, setSchemes] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [applications, setApplications] = useState([])

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        state: "",
        benefits: "",
        official_link: "",
        min_age: "",
        max_age: "",
        category: "",
        education_level: "",
        documents_required: ""
    })

    useEffect(() => {

        if (!token) {
            navigate("/admin-login")
            return
        }

        fetchSchemes()
        fetchApplications()

    }, [])

    const logoutAdmin = () => {

        localStorage.removeItem("auth-token")
        localStorage.removeItem("admin-token")

        navigate("/admin-login")

    }

    const fetchSchemes = async () => {

        try {

            const res = await fetch(`${API_BASE}/vtps/schemes`)
            const data = await res.json()

            setSchemes(Array.isArray(data) ? data : [])

        } catch (error) {

            console.error("Schemes error:", error)
            setSchemes([])

        }

    }

    const fetchApplications = async () => {

        try {

            const res = await fetch(`${API_BASE}/vtps/my-applications`, {
                headers: {
                    "auth-token": token
                }
            })

            const data = await res.json()

            setApplications(
                Array.isArray(data?.applications) ? data.applications : [])

        } catch (error) {

            console.error("Applications error:", error)
            setApplications([])

        }

    }

    const updateStatus = async (id, status) => {

        await fetch(`${API_BASE}/vtps/application/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "auth-token": token
            },
            body: JSON.stringify({ status })
        })

        fetchApplications()

    }

    const deleteScheme = async (id) => {

        await fetch(`${API_BASE}/vtps/schemes/${id}`, {
            method: "DELETE",
            headers: {
                "auth-token": token
            }
        })

        fetchSchemes()

    }

    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })

    }

    const addScheme = async (e) => {

        e.preventDefault()

        const scheme = {
            name: formData.name,
            description: formData.description,
            state: formData.state,
            benefits: formData.benefits.split(","),
            official_link: formData.official_link,
            criteria: {
                min_age: Number(formData.min_age),
                max_age: Number(formData.max_age),
                category: formData.category.split(","),
                education_level: formData.education_level.split(",")
            },
            documents_required: formData.documents_required.split(",")
        }

        const res = await fetch(`${API_BASE}/vtps/schemes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "auth-token": token
            },
            body: JSON.stringify(scheme)
        })

        const data = await res.json()

        if (res.ok) {

            alert("Scheme added successfully")

            setFormData({
                name: "",
                description: "",
                state: "",
                benefits: "",
                official_link: "",
                min_age: "",
                max_age: "",
                category: "",
                education_level: "",
                documents_required: ""
            })

            fetchSchemes()

        } else {

            alert(data.message)

        }

    }

    const sendAIEmails = async () => {

        const res = await fetch(`${API_BASE}/vtps/ai/send-recommendations-email`, {
            method: "POST",
            headers: {
                "auth-token": token
            }
        })

        const data = await res.json()

        alert(data.message)

    }

    return (

        <div className="max-w-6xl mx-auto p-6 space-y-10">

            {/* Header */}

            <div className="flex justify-between items-center">

                <h2 className="text-2xl font-semibold">
                    Admin Dashboard
                </h2>

                <button
                    onClick={logoutAdmin}
                    className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                    Logout
                </button>

            </div>

            {/* AI Recommendation */}

            <div className="bg-purple-50 p-6 rounded border">

                <h3 className="font-semibold mb-3">
                    AI Recommendation
                </h3>

                <button
                    onClick={sendAIEmails}
                    className="bg-purple-600 text-white px-6 py-2 rounded"
                >
                    Run AI Recommendation & Send Emails
                </button>

            </div>

            {/* Add Scheme */}

            <div className="bg-white p-6 rounded shadow">

                <h3 className="font-semibold mb-4">
                    Add New Scheme
                </h3>

                <form onSubmit={addScheme} className="grid grid-cols-2 gap-4">

                    <input name="name" placeholder="Scheme Name" value={formData.name} onChange={handleChange} className="border p-2" />

                    <select name="state" value={formData.state} onChange={handleChange} className="border p-2" required>
                        <option value="">Select State</option>
                        {INDIAN_STATES.map(state => (
                            <option key={state} value={state}>{state}</option>
                        ))}
                    </select>

                    <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} className="border p-2 col-span-2" />

                    <input name="benefits" placeholder="Benefits (comma separated)" value={formData.benefits} onChange={handleChange} className="border p-2 col-span-2" />

                    <input name="min_age" placeholder="Min Age" value={formData.min_age} onChange={handleChange} className="border p-2" />

                    <input name="max_age" placeholder="Max Age" value={formData.max_age} onChange={handleChange} className="border p-2" />

                    <input name="category" placeholder="Category (comma separated)" value={formData.category} onChange={handleChange} className="border p-2" />

                    <input name="education_level" placeholder="Education Level (comma separated)" value={formData.education_level} onChange={handleChange} className="border p-2" />

                    <input name="documents_required" placeholder="Documents (comma separated)" value={formData.documents_required} onChange={handleChange} className="border p-2 col-span-2" />

                    <input name="official_link" placeholder="Official Link" value={formData.official_link} onChange={handleChange} className="border p-2 col-span-2" />

                    <button className="bg-blue-600 text-white py-2 rounded col-span-2">
                        Add Scheme
                    </button>

                </form>

            </div>

            {/* Schemes */}

            <div>

                <h3 className="font-semibold mb-3">
                    All Schemes
                </h3>
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="🔍 Search schemes..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-sm p-3 border border-gray-300 rounded-lg focus:border-blue-500 focus:ring-1 focus:ring-blue-200"
                  />
                </div>

                {schemes
                  .filter(scheme =>
                    scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    scheme.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    scheme.state?.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map(scheme => (

                    <div key={scheme._id} className="border p-4 mb-2 flex justify-between">

                        <p className="font-medium">
                            {scheme.name}
                        </p>

                        <button
                            onClick={() => deleteScheme(scheme._id)}
                            className="bg-red-600 text-white px-3 py-1 rounded"
                        >
                            Delete
                        </button>

                    </div>

                ))}

            </div>

            {/* Applications */}

            <div>

                <h3 className="font-semibold mb-3">
                    Applications
                </h3>

                {applications.map(app => (

                    <div key={app._id} className="border p-4 mb-3">

                        <p>User: {app.user?.name}</p>
                        <p>Scheme: {app.scheme?.name}</p>
                        <p>Status: {app.status}</p>

                        <button
                            onClick={() => updateStatus(app._id, "Approved")}
                            className="bg-green-600 text-white px-3 py-1 mr-2"
                        >
                            Approve
                        </button>

                        <button
                            onClick={() => updateStatus(app._id, "Rejected")}
                            className="bg-red-600 text-white px-3 py-1"
                        >
                            Reject
                        </button>

                    </div>

                ))}

            </div>

        </div>

    )

}

export default AdminDashboard