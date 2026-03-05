import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const Profile = () => {

  const nav = useNavigate()

  const [user, setUser] = useState(null)
  const [editMode, setEditMode] = useState(false)

  const [selectedFile, setSelectedFile] = useState(null)
  const [documentType, setDocumentType] = useState("")
  const [documents, setDocuments] = useState([])

  const token = localStorage.getItem("auth-token")
  const userId = localStorage.getItem("userId")

  useEffect(() => {

    if (!token) {
      nav("/login")
      return
    }

    const fetchProfile = async () => {
      const res = await fetch(`http://localhost:5000/api/vtps/users/${userId}`, {
        headers: {
          "auth-token": token
        }
      })
      const data = await res.json()
      setUser(data)
      setDocuments(data.documents || [])
    }

    fetchProfile()

  }, [token, userId])

  const updateProfile = async () => {
    const res = await fetch(`http://localhost:5000/api/vtps/users/${userId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "auth-token": token
      },
      body: JSON.stringify({
        age: Number(user.age),
        education_level: user.education_level
      })
    })

    const data = await res.json()
    setUser(data)
    setEditMode(false)
  }


  const handleUpload = async () => {
    if (!selectedFile || !documentType) {
      alert("select document type and file")
      return
    }

    const token = localStorage.getItem("auth-token")

    const formData = new FormData()
    formData.append("document", selectedFile)
    formData.append("documentType", documentType)

    const res = await fetch(
      "http://localhost:5000/api/vtps/users/upload-document", {
      method: "POST",
      headers: {
        "auth-token": token
      },
      body: formData
    })

    const data = await res.json()

    if (data.success) {
      alert("Uploaded Successfully")
      setDocuments([
        ...documents,
        {
          type: documentType,
          fileUrl: data.fileUrl
        }
      ])
    } else {
      alert(data.message)
    }
  }

  if (!user) return <p>Loading...</p>

  const DOCUMENT_TYPE = [
    { value: "adhaar", label: "Adhaar Card" },
    { value: "income_certificate", label: "Income Certificate" },
    { value: "caste_certificate", label: "Caste Certificate" },
    { value: "migration_certificate", label: "Migration Certificate" },
    { value: "mrksheet_10th", label: "10th Marksheet" },
    { value: "mrksheet_12th", label: "12th Marksheet" },
    { value: "sem1", label: "Sem 1 Result" },
    { value: "sem2", label: "Sem 2 Result" },
    { value: "sem3", label: "Sem 3 Result" },
    { value: "sem4", label: "Sem 4 Result" },
    { value: "sem5", label: "Sem 5 Result" },
    { value: "sem6", label: "Sem 6 Result" },
    { value: "sem7", label: "Sem 7 Result" },
    { value: "sem8", label: "Sem 8 Result" },
  ]

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-blue-50 py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white shadow-xl rounded-2xl p-8">

        <h2 className="text-2xl font-semibold text-gray-800 mb-8">My Profile</h2>

        <div>
          <p className='text-gray-500'>Full Name:</p>
          <p className='font-medium text-gray-800'>{user.name}</p>
        </div>

        <div>
          <p className='text-gray-500'>Email:</p>
          <p className='font-medium text-gray-800'>{user.email}</p>
        </div>

        <div>
          <p className='text-gray-500'>Age</p>
          {!editMode ? (
            <p className='text-gray-800 font-medium'>{user.age}</p>
          ) : (
            <input type="number" value={user.age} onChange={(e) => setUser({ ...user, age: e.target.value })} className='input-style mt-1' />
          )}
        </div>

        <div>
          <p className='text-gray-500'>State:</p>
          <p className='font-medium text-gray-800'>{user.state}</p>
        </div>

        <div>
          <p className='text-gray-500'>Category:</p>
          <p className='font-medium text-gray-800'>{user.category}</p>
        </div>

        <div>
          <p className='text-gray-500'>Educational Level</p>
          {!editMode ? (
            <p className='font-medium text-gray-800'>{user.education_level}</p>
          ) : (
            <input type="text" value={user.education_level} onChange={(e) => setUser({ ...user, education_level: e.target.value })} className='input-style mt-1' />
          )}
        </div>
      </div>

      <div className='mt-8 flex gap-4'>

        {editMode && (
          <div>
            <input type="number" value={user.age} onChange={(e) => setUser({ ...user, age: e.target.value })} />

            <input type="text" value={user.education_level} onChange={(e) => setUser({ ...user, education_level: e.target.value })} />

            <button onClick={updateProfile} className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition">Save Changes</button>
          </div>
        )}

        <button onClick={() => setEditMode(!editMode)} className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition">
          {editMode ? "Cancel" : "Edit Profile"}
        </button>

      </div>

      <div className="mt-10 border-t pt-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Upload Documents
        </h3>

        <div className="flex flex-col md:flex-row gap-4">

          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            className="input-style"
          >
            <option value="">Select Document Type</option>
            {DOCUMENT_TYPE.map(doc => (
              <option key={doc.value} value={doc.value}>
                {doc.label}
              </option>
            ))}
          </select>

          <input
            type="file"
            onChange={(e) => setSelectedFile(e.target.files[0])}
            className="input-style"
          />

          <button
            onClick={handleUpload}
            className="bg-blue-600 text-white px-6 py-2 rounded-xl hover:bg-blue-700 transition">Upload</button>
        </div>
      </div>

      <div className="mt-8">
        <h4 className="font-medium text-gray-700 mb-3">
          Uploaded Documents
        </h4>

        {documents.length === 0 ? (
          <p className="text-gray-500 text-sm">No documents uploaded</p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc, index) => (
              <div
                key={index}
                className="flex justify-between items-center bg-gray-50 p-3 rounded-lg"
              >
                <span className="text-sm text-gray-700">
                  {doc.type}
                </span>

                <a href={`http://localhost:5000/${doc.fileUrl}`} target="_blank" rel="noreferrer" className="text-blue-600 text-sm hover:underline">View</a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Profile