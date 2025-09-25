import { useEffect, useState } from 'react'
import axios from 'axios'

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('token')}` } }

export default function NotificationsPage() {
  const [pending, setPending] = useState([])
  useEffect(() => {
    axios.get('/api/dashboard/rep', { headers: authHeaders() }).then(res => setPending(res.data.pendingFollowUps || []))
  }, [])
  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Notifications</h1>
      <div className="bg-white rounded shadow p-4">
        <h2 className="font-medium mb-2">Pending Follow-ups</h2>
        <ul className="space-y-1">
          {pending.length === 0 && <li className="text-gray-500">No pending follow-ups.</li>}
          {pending.map(p => (
            <li key={p._id}>{p.name} - {new Date(p.followUpAt).toLocaleString()}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
