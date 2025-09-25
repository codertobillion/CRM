import { Navigate, Route, Routes } from 'react-router-dom'
import { useEffect } from 'react'
import NavBar from './components/NavBar.jsx'
import LoginPage from './pages/LoginPage.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import RepDashboard from './pages/RepDashboard.jsx'
import CustomersPage from './pages/CustomersPage.jsx'
import MessagesPage from './pages/MessagesPage.jsx'
import PaymentsPage from './pages/PaymentsPage.jsx'
import NotificationsPage from './pages/NotificationsPage.jsx'
import { useMemo } from 'react'

function useAuth() {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  return useMemo(() => ({ token, user }), [token])
}

function PrivateRoute({ children, role }) {
  const { token, user } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  if (role && user?.role !== role) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<PrivateRoute><Layout><RepDashboard /></Layout></PrivateRoute>} />
      <Route path="/admin" element={<PrivateRoute role="admin"><Layout><AdminDashboard /></Layout></PrivateRoute>} />
      <Route path="/customers" element={<PrivateRoute><Layout><CustomersPage /></Layout></PrivateRoute>} />
      <Route path="/messages" element={<PrivateRoute><Layout><MessagesPage /></Layout></PrivateRoute>} />
      <Route path="/payments" element={<PrivateRoute><Layout><PaymentsPage /></Layout></PrivateRoute>} />
      <Route path="/notifications" element={<PrivateRoute><Layout><NotificationsPage /></Layout></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

function Layout({ children }) {
  useEffect(() => {
    const key = 'lastFollowupAlert'
    const last = localStorage.getItem(key)
    const today = new Date().toDateString()
    if (last !== today) {
      // soft daily reminder
      fetch('/api/dashboard/rep', { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } })
        .then(r => r.json())
        .then(d => {
          if ((d.pendingFollowUps || []).length > 0) {
            alert(`You have ${d.pendingFollowUps.length} pending follow-up(s) today.`)
          }
          localStorage.setItem(key, today)
        }).catch(()=>{})
    }
  }, [])
  return (
    <div className="min-h-screen">
      <NavBar />
      <div className="max-w-6xl mx-auto">
        {children}
      </div>
    </div>
  )
}


