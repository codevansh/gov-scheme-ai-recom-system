import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { API_BASE } from "../config/api"
import { INDIAN_STATES, CATEGORIES, EDUCATION_LEVELS } from "../config/constants"

const Register = () => {

  const nav = useNavigate()

  const [mode, setMode] = useState("Login")
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    address: "",
    phone_no: "",
    state: "",
    category: "",
    college_name: "",
    education_level: ""
  })

  const changeHandler = (e) => {

    let value = e.target.value

    if (["state", "category", "education_level"].includes(e.target.name)) {
      value = value.toLowerCase().trim()
    }

    setFormData({
      ...formData,
      [e.target.name]: value
    })
  }

  const login = async () => {

    setLoading(true)

    try {

      const res = await fetch(`${API_BASE}/vtps/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      })

      const data = await res.json()

      if (data.success) {
        localStorage.setItem("auth-token", data.token)
        localStorage.setItem("userId", data.userId)
        nav("/")
      } else {
        alert(data.message || "Login Failed")
      }

    } catch (error) {
      alert("Server Error")
    }

    setLoading(false)
  }

  const register = async () => {

    setLoading(true)

    try {

      const res = await fetch(`${API_BASE}/vtps/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...formData,
          age: Number(formData.age)
        })
      })

      const data = await res.json()

      if (data.success) {
        localStorage.setItem("auth-token", data.token)
        localStorage.setItem("userId", data.userId)
        nav("/")
      } else {
        alert(data.message || "Registration Failed")
      }

    } catch (error) {
      alert("Server Error")
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-white shadow-xl rounded-2xl p-8">

        <h1 className="text-2xl font-semibold text-gray-800 text-center mb-6">
          {mode}
        </h1>

        <div className="space-y-4">

          {mode === "Register" && (
            <>

              <input
                type="text"
                name="name"
                placeholder="Name"
                onChange={changeHandler}
                className="input-style"
              />

              <input
                type="number"
                name="age"
                placeholder="Age"
                onChange={changeHandler}
                className="input-style"
              />

              <textarea
                name="address"
                placeholder="Address"
                onChange={changeHandler}
                className="input-style"
              />

              <input
                type="text"
                name="phone_no"
                placeholder="Phone Number"
                onChange={changeHandler}
                className="input-style"
              />

              <select
                name="state"
                onChange={changeHandler}
                className="input-style"
                required
              >
                <option value="">Select State</option>
                {INDIAN_STATES.map(state => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>

              <select
                name="category"
                onChange={changeHandler}
                className="input-style"
                required
              >
                <option value="">Select Category</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat.toUpperCase()}</option>
                ))}
              </select>

              <input
                name="college_name"
                placeholder="College Name *"
                onChange={changeHandler}
                className="input-style"
                required
              />

              <select
                name="education_level"
                onChange={changeHandler}
                className="input-style"
                required
              >
                <option value="">Select Education Level</option>
                {EDUCATION_LEVELS.map(level => (
                  <option key={level} value={level}>{level.toUpperCase()}</option>
                ))}
              </select>

            </>
          )}

          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={changeHandler}
            className="input-style"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={changeHandler}
            className="input-style"
          />

        </div>

        <button
          onClick={mode === "Register" ? register : login}
          disabled={loading}
          className="w-full mt-6 bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition"
        >
          {loading ? "Processing..." : "Continue"}
        </button>

        <div className="text-center mt-4 text-sm text-gray-600">

          {mode === "Register" ? (
            <p>
              Already have an account?{" "}
              <span
                onClick={() => setMode("Login")}
                className="text-blue-600 cursor-pointer font-medium"
              >
                Login
              </span>
            </p>
          ) : (
            <p>
              Don't have an account?{" "}
              <span
                onClick={() => setMode("Register")}
                className="text-blue-600 cursor-pointer font-medium"
              >
                Register
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Register