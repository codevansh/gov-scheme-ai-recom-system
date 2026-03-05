import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { jwtDecode } from 'jwt-decode'
import { UserCircle, LayoutDashboard, FileText, LogOut, CheckCircle, TrendingUp } from 'lucide-react'

const Dashboard = () => {

  const [schemes, setScheme] = useState([])
  const [user, setUser] = useState(null)
  const [appliedCount, setAppliedCount] = useState(0)
  const [eligibleCount, setEligibleCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("auth-token")
      const userId = localStorage.getItem("userId")

      // Fetch schemes
      const schemesRes = await fetch("http://localhost:5000/api/vtps/schemes")
      const schemesData = await schemesRes.json()
      setScheme(schemesData)

      // Fetch user data
      if (userId && token) {
        const userRes = await fetch(`http://localhost:5000/api/vtps/users/${userId}`, {
          headers: { "auth-token": token }
        })
        const userData = await userRes.json()
        setUser(userData)

        // Calculate eligible schemes
        const eligible = calculateEligibleSchemes(userData, schemesData)
        setEligibleCount(eligible.length)

        // Fetch applied applications
        const appsRes = await fetch("http://localhost:5000/api/vtps/my-applications", {
          headers: { "auth-token": token }
        })
        const appsData = await appsRes.json()
        setAppliedCount(appsData.length)
      }

      setLoading(false)
    }

    fetchData()
  }, [])

  // Helper function to calculate eligible schemes
  const calculateEligibleSchemes = (user, schemes) => {
    if (!user || !schemes) return []

    return schemes.filter(scheme => {
      if (!scheme.criteria) return true // No criteria means everyone is eligible

      // Check state
      if (scheme.criteria.state && scheme.criteria.state !== 'ALL' && scheme.criteria.state !== user.state) {
        return false
      }

      // Check age
      if (scheme.criteria.min_age !== undefined && user.age < scheme.criteria.min_age) {
        return false
      }
      if (scheme.criteria.max_age !== undefined && user.age > scheme.criteria.max_age) {
        return false
      }

      // Check category
      if (scheme.criteria.category && scheme.criteria.category.length > 0) {
        if (!scheme.criteria.category.includes(user.category)) {
          return false
        }
      }

      // Check education
      if (scheme.criteria.education_level && scheme.criteria.education_level.length > 0) {
        const userEdu = user.education_level?.toUpperCase()
        const isEligible = scheme.criteria.education_level.some(edu => edu.toUpperCase() === userEdu)
        if (!isEligible) return false
      }

      return true
    })
  }

  const nav = useNavigate()
  const token = localStorage.getItem("auth-token")
  let isAdmin = false

  if (token) {
    const decoded = jwtDecode(token)
    isAdmin = decoded.user.role === 'admin'
  }

  useEffect(() => {
    if (!token) {
      nav("/login")
    }
  }, [token, nav])

  const logout = () => {
    localStorage.removeItem("auth-token")
    localStorage.removeItem("userId")
    nav("/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <div className='bg-white shadow-sm border-b'>
        <div className='max-w-6xl mx-auto px-6 py-4 flex justify-between items-center'>

          <h1 className='text-lg font-semibold text-gray-800 flex items-center gap-2'>
            <LayoutDashboard size={20} /> Dashboard
          </h1>

          <div className='flex items-center gap-6'>
            <button
              onClick={() => nav("/my-applications")}
              className="text-gray-600 hover:text-black font-medium"
            >
              My Applications
            </button>
            <button
              onClick={() => nav("/profile")}
              className="text-gray-600 hover:text-black"
            >
              <UserCircle size={26} />
            </button>
            <button
              onClick={logout}
              className="flex items-center gap-1 text-red-500 hover:text-red-600"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </div>

      <div className='max-w-6xl mx-auto p-6'>
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Welcome{user ? `, ${user.name}` : ''}!
        </h2>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white shadow rounded-xl p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Schemes</p>
                <p className="text-3xl font-bold text-gray-800">{schemes.length}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <FileText size={24} className="text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white shadow rounded-xl p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Eligible Schemes</p>
                <p className="text-3xl font-bold text-gray-800">{eligibleCount}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle size={24} className="text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white shadow rounded-xl p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Applied Schemes</p>
                <p className="text-3xl font-bold text-gray-800">{appliedCount}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <TrendingUp size={24} className="text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* All Schemes */}
        <h3 className="text-xl font-semibold text-gray-800 mb-4">
          All Schemes
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {schemes.map((scheme) => (
            <div
              key={scheme._id}
              className="bg-white shadow rounded-xl p-6 border hover:shadow-md transition"
            >
              <h3 className="text-lg font-semibold text-gray-800">
                {scheme.name}
              </h3>
              <p className="text-sm text-gray-600 mt-2">
                {scheme.benefits?.[0]}
              </p>
              <button
                onClick={() => nav(`/apply/${scheme._id}`)}
                className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                Apply
              </button>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

export default Dashboard

