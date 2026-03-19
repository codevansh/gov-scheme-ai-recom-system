import { useEffect } from "react"
import { useNavigate } from "react-router-dom"

const ProtectedRoute = ({ children }) => {

  const navigate = useNavigate()
  const token = localStorage.getItem("auth-token")

  useEffect(() => {
    if (!token) {
      navigate("/login")
    }
  }, [token, navigate])

  if (!token) {
    return null
  }

  return children
}

export default ProtectedRoute