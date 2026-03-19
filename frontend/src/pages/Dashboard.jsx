import { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE } from "../config/api"
import NLPSearch from "../components/NLPSearch"

const Dashboard = () => {

  const nav = useNavigate()

  const [user, setUser] = useState(null)
  const [schemes, setSchemes] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [aiRecommendations, setAiRecommendations] = useState([])
  const [aiLoading, setAiLoading] = useState(true)
  const [aiError, setAiError] = useState(null)

  const token = localStorage.getItem("auth-token")
  const userId = localStorage.getItem("userId")


  useEffect(() => {
    const fetchUser = async () => {
      if (!token) return
      const res = await fetch(`${API_BASE}/vtps/users/${userId}`, {
        headers: { 'auth-token': token }
      })
      const data = await res.json()
      setUser(data)
    }
    fetchUser()
  }, [])

  useEffect(() => {

    // Replace your existing fetchSchemes with this
    const fetchSchemes = async () => {
      try {
        const res = await fetch(`${API_BASE}/vtps/schemes`);

        // Check if the response is valid JSON
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("API returned HTML instead of JSON. Check backend routes!");
        }

        const data = await res.json();
        setSchemes(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSchemes()

  }, [])

  // AI Recommendations with timeout/retry
  const fetchAIRecommendations = useCallback(async (retryCount = 0) => {
    if (!token) {
      setAiLoading(false)
      return
    }
    try {
      setAiLoading(true)
      setAiError(null)

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10s timeout

      const res = await fetch(`${API_BASE}/vtps/ai/recommendations`, {
        headers: {
          'auth-token': token
        },
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      const data = await res.json()
      if (data.success) {
        setAiRecommendations(data.recommendations || [])
      } else {
        setAiError(data.message || 'AI service temporarily unavailable')
      }
    } catch (err) {
      if (err.name === 'AbortError' || retryCount < 1) {
        // Timeout or first retry - try again or show error
        if (retryCount < 1) {
          setTimeout(() => fetchAIRecommendations(retryCount + 1), 1000)
          return
        }
      }
      setAiError('AI service unavailable (timeout). Using fallback recommendations.')
      console.error('AI Error:', err)
    } finally {
      setAiLoading(false)
    }
  }, [token])

  useEffect(() => {
    fetchAIRecommendations()
  }, [fetchAIRecommendations])

  const handleSendEmail = async () => {
    if (!token) {
      alert('Please login first')
      return
    }
    try {
      const res = await fetch(`${API_BASE}/vtps/ai/send-my-recommendations-email`, {
        method: 'POST',
        headers: {
          'auth-token': token,
          'Content-Type': 'application/json'
        }
      })
      const data = await res.json()
      if (data.success) {
        alert('✅ Recommendations email sent successfully!')
      } else {
        alert(`Email failed: ${data.message}`)
      }
    } catch (err) {
      alert('Error sending email. Check console.')
    }
  }

  const logout = () => {

    localStorage.removeItem("auth-token")
    localStorage.removeItem("userId")
    nav("/login")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    )
  }

  return (

    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}

      <div className='bg-white shadow-sm border-b'>
        <div className='max-w-6xl mx-auto px-6 py-4 flex justify-between items-center'>

          <h1 className='text-lg font-semibold text-gray-800'>
            Dashboard
          </h1>

          <div className='flex items-center gap-6'>

            {token ? (
              <>
                <button
                  onClick={() => nav("/my-applications")}
                  className="text-gray-600 hover:text-black"
                >
                  My Applications
                </button>

                <button
                  onClick={() => nav("/profile")}
                  className="text-gray-600 hover:text-black"
                >
                  Profile
                </button>

                <button
                  onClick={logout}
                  className="text-red-500 hover:text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => nav("/login")}
                  className="text-gray-600 hover:text-black"
                >
                  Login
                </button>

                <button
                  onClick={() => nav("/register")}
                  className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                  Register
                </button>
              </>
            )}

          </div>
        </div>
      </div>

      {/* AI Recommendations Hero */}
      <div className="max-w-6xl mx-auto p-6 mb-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-4 flex items-center gap-3 bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            🤖 Your AI Recommendations
          </h2>
          <p className="text-xl text-gray-600 mb-4">Top 3 schemes handpicked by AI for your profile</p>
          {aiError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {aiError}
            </div>
          )}
        </div>

        {/* NLP Search Integration */}
        <div className="bg-linear-to-r from-purple-500/10 to-blue-500/10 backdrop-blur-sm border border-purple-200/50 p-6 rounded-3xl mb-8 shadow-2xl">
          <NLPSearch onResults={(results) => {
            setAiRecommendations(results || []);
            setAiError(null);
          }} />
        </div>

        {aiLoading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl animate-pulse border">
                <div className="h-8 bg-linear-to-r from-gray-200 to-gray-300 rounded-lg w-4/5 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
                <div className="space-y-2">
                  <div className="h-12 bg-linear-to-r from-gray-200 to-gray-300 rounded-xl w-full"></div>
                  <div className="h-12 bg-linear-to-r from-gray-200 to-gray-300 rounded-xl w-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : aiRecommendations.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-8">
            {aiRecommendations.map((rec) => (
              <div
                key={rec.schemeId || rec.scheme_id}
                className="group bg-white hover:bg-linear-to-br hover:from-blue-50 hover:to-emerald-50 p-8 rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 border-2 border-white hover:border-blue-200 hover:ring-4 ring-blue-100/50"
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-black text-2xl text-gray-900 group-hover:text-blue-700 line-clamp-2 leading-tight">
                    {rec.schemeName || rec.scheme_id}
                  </h3>
                  <div className="bg-linear-to-r from-emerald-400 to-green-500 text-white px-4 py-2 rounded-full text-lg font-bold shadow-lg">
                    {rec.match_score || '95%'}
                  </div>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed line-clamp-3 font-medium">
                  "{rec.reason}"
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t">
                  <button
                    onClick={() => nav(`/apply/${rec.scheme_id || rec.schemeId}`)}
                    className="flex-1 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 px-4 rounded-xl font-bold text-sm shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-2"
                  >
                    🚀 Apply Now
                  </button>

                  {user?.role === "admin" && (
                    <button
                      onClick={handleSendEmail}
                      className="flex-1 bg-linear-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white py-3 px-4 rounded-xl font-semibold text-sm shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      Send Email
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-linear-to-b from-gray-50 to-white rounded-3xl shadow-xl">
            <div className="text-6xl mb-4">🤖</div>
            <h3 className="text-2xl font-bold text-gray-700 mb-2">
              {aiError ? 'AI Service Unavailable' : 'No Recommendations Yet'}
            </h3>
            <p className="text-xl text-gray-500 max-w-md mx-auto mb-6">
              {aiError
                ? 'Using fallback recommendations. Complete profile for AI-powered matches!'
                : 'Complete your <a href="/profile" className="text-blue-600 hover:underline font-semibold">profile</a> for personalized AI matches!'
              }
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => fetchAIRecommendations()}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
              >
                🔄 Retry AI
              </button>
              <button
                onClick={() => window.location.reload()}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all"
              >
                Reload
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Schemes */}
      <div className="max-w-6xl mx-auto p-6">
        <h2 className="text-3xl font-bold mb-8 flex items-center gap-3 text-gray-800 border-b pb-6">
          📋 Browse All Schemes
        </h2>
        <div className="mb-6">
          <input
            type="text"
            placeholder="🔍 Search schemes by name, description, state..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-md p-4 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 ring-blue-100/50 focus:outline-none shadow-lg transition-all text-lg"
          />
        </div>
        <div className="grid md:grid-cols-3 gap-6">

          {schemes
            .filter((scheme) =>
              scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              scheme.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              scheme.state?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              scheme.benefits?.some(b => b.toLowerCase().includes(searchTerm.toLowerCase()))
            )
            .map((scheme) => (
              <div key={scheme._id} className="bg-white p-6 rounded shadow">
                <h3 className="font-semibold">
                  {scheme.name}
                </h3>

                <p className="text-sm text-gray-600 mt-2">
                  {scheme.benefits?.[0]}
                </p>

                <button
                  onClick={() => nav(`/apply/${scheme._id}`)}
                  className="mt-4 w-full bg-blue-600 text-white py-2 rounded"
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