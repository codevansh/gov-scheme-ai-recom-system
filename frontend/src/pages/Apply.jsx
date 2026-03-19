import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { API_BASE } from "../config/api"

const Apply = () => {

  const { id } = useParams()
  const nav = useNavigate()

  const token = localStorage.getItem("auth-token")
  const userId = localStorage.getItem("userId")

  const [scheme, setScheme] = useState(null)
  const [user, setUser] = useState(null)

  const [uploadedDocs, setUploadedDocs] = useState([])
  const [missingDocs, setMissingDocs] = useState([])
  const [requiredDocs, setRequiredDocs] = useState([])

  const [aiEligibility, setAiEligibility] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const normalize = (doc) => {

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

  const fetchScheme = async () => {

    const res = await fetch(`${API_BASE}/vtps/schemes/${id}`)
    const data = await res.json()

    setScheme(data)

  }

  const fetchUser = async () => {
    const res = await fetch(`${API_BASE}/vtps/users/${userId}`, {
      headers: { "auth-token": token }
    })
    const data = await res.json()
    setUser(data)

  }

  const fetchAIEligibility = async () => {

    try {
      const res = await fetch(`${API_BASE}/vtps/ai/eligibility/${id}`, {
        headers: { "auth-token": token }
      })
      const data = await res.json()

      if (data.success) {
        setAiEligibility(data.eligibility)
      }

    } catch (err) {
      console.error(err)
    }

  }

  // --------------------------------
  // Get semester result documents
  // --------------------------------

  const getResultDocs = () => {

    const results = []

    if (!user) return results

    for (let i = 1; i <= 8; i++) {

      if (user[`sem${i}_result`]) {
        results.push(`sem${i} result`)
      }

    }

    return results

  }

  // --------------------------------
  // Check documents
  // --------------------------------

  const checkDocuments = () => {

    if (!scheme || !user) return

    const required = scheme.documents_required || []

    const uploadedRaw = user.documents?.map(d => d.type) || []
    const uploadedNormalized = uploadedRaw.map(normalize)

    const resultDocs = getResultDocs()
    const resultNormalized = resultDocs.map(normalize)

    const availableDocs = [...uploadedNormalized, ...resultNormalized]

    const missing = required.filter(
      doc => !availableDocs.includes(normalize(doc))
    )

    setRequiredDocs(required)
    setUploadedDocs([...uploadedRaw, ...resultDocs])
    setMissingDocs(missing)

  }

  // --------------------------------
  // Apply Scheme
  // --------------------------------

  const applyScheme = async () => {

    if (missingDocs.length > 0) {

      setError("Upload required documents before applying.")
      return

    }

    try {

      const res = await fetch(`${API_BASE}/vtps/application`, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "auth-token": token
        },

        body: JSON.stringify({
          schemeId: id
        })

      })

      const data = await res.json()

      if (data.success) {

        alert("Application submitted successfully")
        nav("/my-applications")

      } else {

        setError(data.message)

      }

    } catch (err) {

      console.error(err)
      setError("Something went wrong")

    }

  }

  // --------------------------------
  // Initial load
  // --------------------------------

  useEffect(() => {

    if (!token) {

      nav("/login")
      return

    }

    const load = async () => {

      await fetchScheme()
      await fetchUser()

      setLoading(false)

    }

    load()

  }, [])

  // --------------------------------
  // Recheck documents
  // --------------------------------

  useEffect(() => {

    if (user && scheme) {

      checkDocuments()
      fetchAIEligibility()

    }

  }, [user, scheme])

  if (loading) return <p className="p-6">Loading...</p>
  if (!scheme) return <p className="p-6">Scheme not found</p>

  return (

    <div className="min-h-screen bg-gray-50 p-6">

      <div className="max-w-3xl mx-auto bg-white shadow rounded-xl p-6">

        <h2 className="text-xl font-semibold text-gray-800">
          {scheme.name}
        </h2>

        <p className="mt-2 text-gray-600">
          {scheme.description}
        </p>

        {/* Benefits */}

        <h3 className="font-semibold mt-4">Benefits</h3>

        <ul className="list-disc ml-5">
          {scheme.benefits?.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>

        {/* Eligibility */}

        <h3 className="font-semibold mt-4">Eligibility Criteria</h3>

        <ul className="list-disc ml-5">

          {scheme.criteria?.min_age && (
            <li>Minimum Age: {scheme.criteria.min_age}</li>
          )}

          {scheme.criteria?.max_age && (
            <li>Maximum Age: {scheme.criteria.max_age}</li>
          )}

          {scheme.criteria?.category && (
            <li>Category: {scheme.criteria.category.join(", ")}</li>
          )}

          {scheme.criteria?.education_level && (
            <li>Education: {scheme.criteria.education_level.join(", ")}</li>
          )}

        </ul>

        {/* AI Eligibility */}

        {aiEligibility && (

          <div className="mt-5 p-4 bg-purple-50 border rounded-lg">

            <h4 className="font-semibold text-purple-700">
              AI Eligibility Analysis
            </h4>

            <p>
              <b>Status:</b>{" "}
              {aiEligibility?.eligible ? "Eligible" : "Not Eligible"}
            </p>

            <p>
              <b>Confidence:</b> {aiEligibility?.confidence}
            </p>

          </div>

        )}

        {/* Documents */}

        <h3 className="font-semibold mt-6">Documents</h3>

        <div className="mt-3">

          <p className="text-blue-700 font-medium">Required Documents</p>

          <ul className="list-disc ml-5 mt-2">

            {requiredDocs.map((doc, i) => (

              <li key={i}>{doc}</li>

            ))}

          </ul>

        </div>

        {/* Available */}

        {uploadedDocs.length > 0 && (

          <div className="mt-3">

            <p className="text-green-700 font-medium">
              Available Documents
            </p>

            <ul className="list-disc ml-5">

              {uploadedDocs.map((doc, i) => (

                <li key={i} className="text-green-600">

                  ✔ {doc}

                </li>

              ))}

            </ul>

          </div>

        )}

        {/* Missing */}

        {missingDocs.length > 0 && (

          <div className="mt-3">

            <p className="text-red-700 font-medium">
              Missing Documents
            </p>

            <ul className="list-disc ml-5">

              {missingDocs.map((doc, i) => (

                <li key={i} className="text-red-600">

                  ❌ {doc}

                </li>

              ))}

            </ul>

          </div>

        )}

        {error && (
          <p className="text-red-600 mt-3">{error}</p>
        )}

        <button
          disabled={missingDocs.length > 0}
          onClick={applyScheme}
          className={`mt-6 px-4 py-2 rounded ${missingDocs.length > 0
            ? "bg-gray-400 text-white"
            : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
        >
          Apply
        </button>

      </div>

    </div>

  )

}

export default Apply