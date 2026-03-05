import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const Register = () => {

  const nav = useNavigate()

  const [mode, setMode] = useState("Login")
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
    education_level: "",
  })

  const changeHandler = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const login = async () => {
    const res = await fetch("http://localhost:5000/api/vtps/login", {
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
  }

  const register = async () => {
    const res = await fetch("http://localhost:5000/api/vtps/register", {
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
      alert(data.message || "Registeration Failed")
    }
  }

  return (
    <div className='min-h-screen bg-gray-100 flex items-center justify-center px-4'>

      <div className='w-full max-w-md bg-white shadow-xl rounded-2xl 
      p-8'>

        <h1 className='text-2xl font-semibold text-gray-800 text-center mb-6'>{mode}</h1>

        <div className='space-y-4'>
          {
            mode === "Register" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" value={formData.name} name="name" onChange={changeHandler} placeholder='Name' className="input-style" />

                <input type="number" name='age' onChange={changeHandler} placeholder='Age' className="input-style" />

                <textarea name="address" rows='5' onChange={changeHandler} placeholder='Address' className="input-style md:col-span-2"></textarea>

                <input type="text" name='phone_no' onChange={changeHandler} placeholder='Phone Number' className="input-style" />

                <input name='state' onChange={changeHandler} placeholder='State' className="input-style" />

                <input name="category" placeholder='Category (OPEN/OBC/SC/ST)' onChange={changeHandler} className="input-style" />

                <input type="text" name='college_name' placeholder='College Name' onChange={changeHandler} className="input-style" />

                <input type='text' name="education_level" placeholder='Educational Level (UG/PG)' onChange={changeHandler} className="input-style" />

              </div>
            )
          }

          <input type="email" name='email' onChange={changeHandler} placeholder='Email Id' className="input-style" />

          <input type="password" name='password' onChange={changeHandler} placeholder='Password' className="input-style" />
        </div>

        <button onClick={mode === "Register" ? register : login} className='w-full mt-6 bg-blue-600 text-white py-2.5 rounded-lg font-medium hover:bg-blue-700 transition duration-200'>
          Continue
        </button>

        <div className='text-center mt-4 text-sm text-gray-600'>
          {mode === "Register" ? (
            <p >
              Already Have an Account? <span onClick={() => setMode("Login")} className="text-blue-600 cursor-pointer font-medium hover:underline">Login</span>
            </p>
          ) : (
            <p >
              Don't Have an Account? <span onClick={() => setMode("Register")} className="text-blue-600 cursor-pointer font-medium hover:underline">Register</span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Register