import { useEffect, useState } from "react"
import { API_BASE } from "../config/api"

const EligibleScheme = () => {

  const [schemes, setSchemes] = useState([])

  const token = localStorage.getItem("auth-token")
  const userId = localStorage.getItem("userId")

  useEffect(() => {

    const fetchSchemes = async () => {

      const res = await fetch(`${API_BASE}/vtps/users/${userId}/eligible-schemes`, {
        headers: { "auth-token": token }
      })

      const data = await res.json()

      setSchemes(Array.isArray(data) ? data : [])

    }

    fetchSchemes()

  }, [])

  return (
    <div className="max-w-4xl mx-auto p-6">

      <h2 className="text-xl font-semibold mb-4">
        Eligible Schemes
      </h2>

      {schemes.length === 0 && <p>No eligible schemes</p>}

      {schemes.map((scheme) => (

        <div key={scheme._id} className="border p-4 rounded mb-4">

          <h3 className="font-semibold">{scheme.name}</h3>

          <p>{scheme.description}</p>

        </div>

      ))}

    </div>
  )

}

export default EligibleScheme