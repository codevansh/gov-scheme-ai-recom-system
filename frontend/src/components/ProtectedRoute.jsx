import React from 'react'
import { useNavigate } from 'react-router-dom'

const ProtectedRoute = ({ children }) => {
    const nav = useNavigate()
    const token = localStorage.getItem("auth-token")

    if (!token) {
        nav("/login")
        return
    }
    return children
   
}

export default ProtectedRoute