import { Link, useNavigate } from 'react-router-dom'

export default function NavBar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  function logout() {
    localStorage.removeItem('token'); localStorage.removeItem('user'); navigate('/login')
  }
  return (
    <div className="bg-white shadow sticky top-0 z-10">
      <div className="max-w-6xl mx-auto flex items-center justify-between p-3">
        <div className="flex items-center gap-3">
          <Link to="/" className="font-semibold">CRM Lite</Link>
          <Link to="/customers" className="text-sm text-gray-600">Customers</Link>
          <Link to="/messages" className="text-sm text-gray-600">Messages</Link>
          <Link to="/payments" className="text-sm text-gray-600">Payments</Link>
          <Link to="/notifications" className="text-sm text-gray-600">Notifications</Link>
          {user?.role === 'admin' && <Link to="/admin" className="text-sm text-gray-600">Admin</Link>}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-gray-600">{user?.name}</span>
          <button onClick={logout} className="border px-3 py-1 rounded">Logout</button>
        </div>
      </div>
    </div>
  )
}


