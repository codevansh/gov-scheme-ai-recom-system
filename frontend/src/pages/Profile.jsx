import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE } from "../config/api"
import {
  EDUCATION_LEVELS,
  SCHOOL_LEVELS,
  GENDERS,
  EMPLOYMENT_STATUSES,
  DISABILITY_STATUSES,
  RURAL_URBAN,
  BPL_STATUSES,
  CATEGORIES,
  INDIAN_STATES,
  getMaxSems
} from "../config/constants"

const Profile = () => {

  const nav = useNavigate()
  const token = localStorage.getItem("auth-token")
  const userId = localStorage.getItem("userId")

  const [user, setUser] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [documents, setDocuments] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [documentType, setDocumentType] = useState("")
  const [showPreview, setShowPreview] = useState(false)
  const [previewUrl, setPreviewUrl] = useState("")

  const DOCUMENT_TYPES = [
    "Aadhaar Card",
    "Income Certificate",
    "Caste Certificate",
    "Domicile Certificate",
    "Disability Certificate",
    "10th Marksheet",
    "12th Marksheet",
    "Graduation Marksheet"
  ]

  const requiredFields = [
    "age",
    "state",
    "category",
    "education_level",
    "income",
    "gender",
    "employment_status",
    "phone_no"
  ]

  const getCompletionPercentage = () => {
    if (!user) return 0
    const filled = requiredFields.filter(f => user[f])
    return Math.round((filled.length / requiredFields.length) * 100)
  }

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/vtps/users/${userId}`, {
        headers: { "auth-token": token }
      })
      const data = await res.json()
      setUser(data)
      setDocuments(data.documents || [])
    } catch (err) {
      console.error("Profile fetch error:", err)
    }
  }

  useEffect(() => {
    if (!token || !userId) {
      nav("/login")
      return
    }
    fetchProfile()
  }, [])

  const updateProfile = async () => {
    const res = await fetch(`${API_BASE}/vtps/users/${userId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "auth-token": token
      },
      body: JSON.stringify(user)
    })
    const data = await res.json()
    setUser(data)
    setEditMode(false)
    alert("Profile updated successfully")
  }

  const uploadDocument = async () => {
    try {

      if (!selectedFile || !documentType) {
        alert("Select file and document type")
        return
      }

      const formData = new FormData()
      formData.append("document", selectedFile)
      formData.append("documentType", documentType)

      const res = await fetch(`${API_BASE}/vtps/users/upload-document`, {
        method: "POST",
        headers: { "auth-token": token },
        body: formData
      })

      const data = await res.json()

      if (!data.success) {
        alert(data.message)
        return
      }

      await fetchProfile()
      setSelectedFile(null)
      setDocumentType("")
      alert("Document uploaded successfully")

    } catch (err) {
      console.error("Upload error:", err)
      alert("Upload failed")
    }
  }

  const deleteDocument = async (docId) => {
    try {

      const res = await fetch(`${API_BASE}/vtps/users/${userId}/documents/${docId}`, {
        method: "DELETE",
        headers: { "auth-token": token }
      })

      const data = await res.json()

      if (!res.ok) {
        alert(data.message || "Delete failed")
        return
      }

      setDocuments(prev => prev.filter(doc => doc._id !== docId))

    } catch (err) {
      console.error("Delete failed:", err)
    }
  }

  const openPreview = (fileUrl) => {
    setPreviewUrl(`${API_BASE}/${fileUrl}`)
    setShowPreview(true)
  }

  if (!user) {
    return <p className="text-center mt-10">Loading...</p>
  }

  const completion = getCompletionPercentage()

  return (

    <div className="max-w-4xl mx-auto p-6 space-y-8">

      {/* HEADER */}

      <div className="bg-linear-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border">

        <div className="flex justify-between items-center mb-2">

          <h1 className="text-2xl font-bold">My Profile</h1>

          <div className="text-right">
            <div className="text-sm text-gray-600">Completion</div>
            <div className="text-2xl font-bold text-green-600">{completion}%</div>
          </div>
        </div>

        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-linear-to-r from-green-400 to-blue-500 h-3 rounded-full"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* PROFILE FORM */}

      <div className="grid md:grid-cols-2 gap-6 bg-white p-8 rounded-xl shadow">

        {[
          { label: "Full Name", field: "name", disabled: true },
          { label: "Email", field: "email", disabled: true },
          { label: "Phone", field: "phone_no" },
          { label: "Age", field: "age" },
          { label: "Gender", field: "gender", options: GENDERS },
          { label: "State", field: "state", options: INDIAN_STATES },
          { label: "Category", field: "category", options: CATEGORIES },
          { label: "Annual Income", field: "income" },
          { label: "College", field: "college_name" },
          { label: "Current Year", field: "current_year", options: ["1st_year", "2nd_year", "3rd_year", "4th_year"] },
          { label: "Education Level", field: "education_level", options: EDUCATION_LEVELS },
          { label: "Employment", field: "employment_status", options: EMPLOYMENT_STATUSES },
          { label: "Rural/Urban", field: "rural_urban", options: RURAL_URBAN },
          { label: "Disability", field: "disability_status", options: DISABILITY_STATUSES },
          { label: "BPL Status", field: "bpl_status", options: BPL_STATUSES },
          { label: "Address", field: "address", type: "textarea" }
        ].map(({ label, field, type = "text", options, disabled }) => (

          <div key={field} className="space-y-2">

            <label className="font-medium">{label}</label>

            {editMode ? (
              options ? (
                <select
                  value={user[field] || ""}
                  onChange={e => setUser({ ...user, [field]: e.target.value })}
                  className="w-full p-3 border rounded"
                >
                  <option value="">Select</option>
                  {options.map(opt => (<option key={opt}>{opt}</option>))}
                </select>
              ) : type === "textarea" ? (
                <textarea
                  value={user[field] || ""}
                  onChange={e => setUser({ ...user, [field]: e.target.value })}
                  className="w-full p-3 border rounded"
                />
              ) : (
                <input
                  type={type}
                  value={user[field] || ""}
                  disabled={disabled}
                  onChange={e => setUser({ ...user, [field]: e.target.value })}
                  className="w-full p-3 border rounded"
                />
              )
            ) : (
              <div className="p-3 bg-gray-50 rounded min-h-13 flex items-center">
                {user[field] || "Not set"}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* SEMESTER VIEW */}

      {!editMode && !SCHOOL_LEVELS.includes((user.education_level || "").toLowerCase()) && (

        <div className="p-6 bg-gray-50 rounded-xl border">

          <h4 className="font-semibold mb-4">Semester Results</h4>

          <div className="grid md:grid-cols-4 gap-3">

            {[...Array(getMaxSems(user.education_level)).keys()].map(i => {

              const sem = i + 1
              const marks = user[`sem${sem}_result`]

              if (!marks) return null

              return (

                <div key={sem} className="p-3 bg-white border rounded">

                  <div className="text-sm text-gray-500">
                    Sem {sem}
                  </div>

                  <div className="font-semibold">
                    CGPA: {marks}
                  </div>

                  {user[`sem${sem}_seat`] && (
                    <div className="text-xs text-gray-600">
                      Seat No: {user[`sem${sem}_seat`]}
                    </div>
                  )}

                  {user[`sem${sem}_seat`] && (
                    <div className="text-xs text-gray-500">
                      Seat: {user[`sem${sem}_seat`]}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* SEMESTER EDIT */}

      {editMode && !SCHOOL_LEVELS.includes((user.education_level || "").toLowerCase()) && (

        <div className="p-6 bg-indigo-50 rounded-xl border">

          <h4 className="font-semibold mb-4">Semester Results</h4>

          <div className="grid md:grid-cols-2 gap-4">

            {[...Array(getMaxSems(user.education_level)).keys()].map(i => {

              const sem = i + 1

              return (

                <div key={sem} className="border p-3 rounded bg-white">

                  <div className="mb-2">Semester {sem}</div>

                  <div className="grid grid-cols-2 gap-2">

                    <input
                      type="text"
                      placeholder="Seat No"
                      value={user[`sem${sem}_seat`] || ""}
                      onChange={e => setUser({ ...user, [`sem${sem}_seat`]: e.target.value })}
                      className="p-2 border rounded"
                    />

                    <input
                      type="number"
                      min="0"
                      max="10"
                      step="0.1"
                      placeholder="CGPA"
                      value={user[`sem${sem}_result`] || ""}
                      onChange={e => setUser({ ...user, [`sem${sem}_result`]: parseFloat(e.target.value) })}
                      className="p-2 border rounded"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex gap-3">

        <button
          onClick={() => setEditMode(!editMode)}
          className="flex-1 bg-blue-600 text-white py-3 rounded"
        >
          {editMode ? "Cancel" : "Edit Profile"}
        </button>

        {editMode && (
          <button onClick={updateProfile} className="flex-1 bg-green-600 text-white py-3 rounded">Save Changes</button>
        )}
      </div>

      {/* DOCUMENT SECTION */}

      <div className="space-y-6">

        <h3 className="text-xl font-bold">Documents ({documents.length})</h3>

        <div className="flex gap-3">

          <select value={documentType} onChange={e => setDocumentType(e.target.value)} className="p-3 border rounded">

            <option value="">Select Document</option>
            {DOCUMENT_TYPES.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <input type="file" accept="image/*,application/pdf" onChange={e => setSelectedFile(e.target.files[0])} />

          <button onClick={uploadDocument} className="bg-blue-600 text-white px-6 py-2 rounded">Upload</button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">

          {documents.map(doc => (

            <div key={doc._id} className="border p-4 rounded">

              <div className="font-semibold">{doc.type}</div>

              <div className="space-x-2 mt-2">

                <button onClick={() => openPreview(doc.fileUrl)} className="text-blue-600">Preview</button>

                <button onClick={() => deleteDocument(doc._id)} className="text-red-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PREVIEW MODAL */}
      {showPreview && (

        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center" onClick={() => setShowPreview(false)}>

          <div className="bg-white max-w-4xl w-full" onClick={e => e.stopPropagation()}>

            {previewUrl.endsWith(".pdf") ? (
              <iframe src={previewUrl} className="w-full h-[80vh]" />
            ) : (
              <img src={previewUrl} className="w-full" />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Profile