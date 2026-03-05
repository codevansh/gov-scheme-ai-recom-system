import { BrowserRouter, Routes, Route } from "react-router-dom"
import Register from './pages/Register'
import Dashboard from "./pages/Dashboard"
import EligibleScheme from './pages/EligibleScheme'
import Profile from './pages/Profile'
import AdminDashboard from "./pages/AdminDashboard"
import ProtectedRoute from './components/ProtectedRoute'
import Apply from "./pages/Apply"
import MyApplications from "./pages/MyApplications"

function App() {

  return (
    <div>
      <BrowserRouter>
        <Routes>

          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/login" element={<Register />} />
          <Route path="/register" element={<Register />} />

          <Route path="/admin-dashboard" element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />

          <Route path="/eligible" element={
            <ProtectedRoute>
              <EligibleScheme />
            </ProtectedRoute>
          } />

          <Route path="/apply/:id" element={
            <ProtectedRoute>
              <Apply />
            </ProtectedRoute>
          } />

          <Route path="/my-applications" element={
            <ProtectedRoute>
              <MyApplications />
            </ProtectedRoute>
          } />

        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
