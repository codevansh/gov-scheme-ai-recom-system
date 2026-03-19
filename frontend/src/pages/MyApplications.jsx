import { useEffect, useState } from "react"
import { API_BASE } from "../config/api"

const MyApplications = () => {

  const [applications, setApplications] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem("auth-token")
  if (!token) {
    console.error("No auth token found")
    return
  }

  const normalize = (doc) => {
    if (!doc) return ""

    const clean = doc.toLowerCase().replace(/[\s\-_]+/g, "")

    if (clean.includes("aadhaar") || clean.includes("adhaar") || clean.includes("aadhar")) {
      return "aadhaar"
    }

    if (clean.includes("income")) {
      return "income_certificate"
    }

    if (clean.includes("caste")) {
      return "caste_certificate"
    }

    if (clean.includes("domicile")) {
      return "domicile_certificate"
    }

    if (clean.includes("disability")) {
      return "disability_certificate"
    }

    if (clean.includes("10th")) {
      return "10th_marksheet"
    }

    if (clean.includes("12th")) {
      return "12th_marksheet"
    }

    return clean
  }

  const getResultDocs = () => {
    if (!user) return []
    const results = []
    for (let i = 1; i <= 8; i++) {
      if (user[`sem${i}_result`]) {
        results.push(`sem${i} result`)
      }
    }
    return results
  }

  useEffect(() => {

    const fetchData = async () => {

      const userId = localStorage.getItem("userId")
      const appsRes = await fetch(`${API_BASE}/vtps/my-applications`, {
        headers: { "auth-token": token }
      })

      const appsData = await appsRes.json()
      console.log("Applications API response:", appsData)
      
      const userRes = await fetch(`${API_BASE}/vtps/users/${userId}`, {
        headers: { "auth-token": token }
      })

      const userData = await userRes.json()

      if (appsData.success) {
        setApplications(appsData.applications || [])
      } else {
        console.error("Failed to fetch applications:", appsData.message)
        setApplications([])
      }

      setUser(userData)
      setLoading(false)
    }
    fetchData()
  }, [])

  if (loading) return <p>Loading...</p>

  const uploadedDocs =
    user?.documents?.map(d => normalize(d.type)) || []

  const resultDocs =
    getResultDocs().map(normalize)

  const availableDocs =
    [...uploadedDocs, ...resultDocs]

  return (

    <div className="max-w-3xl mx-auto p-6">

      <h2 className="text-xl font-semibold mb-6">
        My Applications
      </h2>

      {applications.length === 0 && (
        <p>No applications submitted</p>
      )}

      {applications.map((app) => {

        const required =
          app.scheme?.documents_required || []

        const missing =
          required.filter(
            doc => !availableDocs.includes(normalize(doc))
          )

        return (
          <div
            key={app._id}
            className="border p-4 rounded mb-4 bg-white shadow-sm"
          >

            <div className="flex justify-between items-start mb-2">

              <h3 className="font-semibold text-lg">
                {app.scheme?.name}
              </h3>

              <button
                onClick={async () => {

                  if (!window.confirm("Delete this application?")) return

                  try {

                    const res = await fetch(
                      `${API_BASE}/vtps/application/${app._id}`,
                      {
                        method: "DELETE",
                        headers: { "auth-token": token }
                      }
                    )

                    const data = await res.json()

                    if (data.success) {
                      setApplications(prev =>
                        prev.filter(a => a._id !== app._id)
                      )
                      alert("Application deleted")
                    } else {
                      alert(data.message || "Delete failed")
                    }

                  } catch {
                    alert("Delete failed")
                  }
                }}
                className="text-red-500 hover:text-red-700 text-sm font-medium"
              >
                Delete
              </button>
            </div>

            <p className="text-gray-600 mb-2">
              Status:
              <span className="font-semibold ml-1">
                {app.status}
              </span>
            </p>

            <p className="text-xs text-gray-500">
              Applied:
              {" "}
              {new Date(app.createdAt).toLocaleDateString()}
            </p>

            {/* Missing documents (optional) */}
            {missing.length > 0 && (
              <div className="mt-3">
                <p className="text-red-600 text-sm font-semibold">
                  Missing Documents
                </p>

                <ul className="list-disc ml-5 text-sm">
                  {missing.map((doc, i) => (
                    <li key={i}>
                      ❌ {doc}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default MyApplications