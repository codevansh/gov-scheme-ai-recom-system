import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const EligibleScheme = () => {

  const nav = useNavigate()

  const [schemes, setScheme] = useState([])
  const [loading, setLoading] = useState(true)

  const token = localStorage.getItem("auth-token")
  const userId = localStorage.getItem("userId")

  useEffect(() => {

    if (!token) {
      nav("/login")
    }

    const fetchEligibleSchemes = async () => {
      try {

        const res = await fetch(`http://localhost:5000/api/vtps/users/${userId}/eligible-schemes`, {
          headers: {
            "auth-token": token
          }
        })

        const data = await res.json()

        setScheme(data)
        setLoading(false)

      } catch (error) {
        console.log(error)
        setLoading(false)
      }
    }
    fetchEligibleSchemes()

  }, [token, userId])

  if (loading) return <p>Loading...</p>

  return (
    <div>
      <h2>EligibleScheme</h2>

      {schemes.length === 0 ? (
        <p>You are currently not eligible in any of the schemes.</p>
      ) : (
        schemes.map((scheme) => (
          <div key={scheme._id}>
            <h3>{scheme.name}</h3>
            <p>
              <b>State:</b> {scheme.state}
            </p>
            <p>
              <b>Benefits:</b> {scheme.benefits}
            </p>
            <div>
              <b>Documents Required:</b>
              {scheme.documents_required?.length > 0 ? (
                <ul>
                  {scheme.documents_required.map((doc, index) => (
                    <li key={index}>{doc}</li>
                  ))}
                </ul>
              ) : (
                "None"
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )
}

export default EligibleScheme