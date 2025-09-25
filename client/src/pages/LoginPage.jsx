import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

export default function LoginPage() {
  const [email, setEmail] = useState('owner@example.com')
  const [password, setPassword] = useState('ChangeMe123!')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    // Load Google Identity Services
    const id = 'google-oauth'
    if (!document.getElementById(id)) {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      s.defer = true
      s.id = id
      document.body.appendChild(s)
    }
  }, [])

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
    if (!window.google || !clientId) return
    try {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            const res = await axios.post('/api/auth/google', { idToken: response.credential })
            localStorage.setItem('token', res.data.token)
            localStorage.setItem('user', JSON.stringify(res.data.user))
            navigate(res.data.user.role === 'admin' ? '/admin' : '/')
          } catch (e) {
            console.error(e)
            alert('Google login failed')
          }
        }
      })
      window.google.accounts.id.renderButton(
        document.getElementById('g-login'),
        { theme: 'outline', size: 'large', width: 320 }
      )
    } catch {}
  })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await axios.post('/api/auth/login', { email, password })
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate(res.data.user.role === 'admin' ? '/admin' : '/')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded p-6 w-full max-w-sm">
        <h1 className="text-xl font-semibold mb-4">Sign in</h1>
        <label className="block mb-2 text-sm">Email</label>
        <input className="w-full border rounded px-3 py-2 mb-4" value={email} onChange={e=>setEmail(e.target.value)} />
        <label className="block mb-2 text-sm">Password</label>
        <input type="password" className="w-full border rounded px-3 py-2 mb-4" value={password} onChange={e=>setPassword(e.target.value)} />
        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}
        <button className="w-full bg-blue-600 text-white py-2 rounded">Login</button>
        <div className="mt-4" id="g-login"></div>
      </form>
    </div>
  )
}


