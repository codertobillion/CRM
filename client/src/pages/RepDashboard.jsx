import { useEffect, useState } from 'react'
import axios from 'axios'

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('token')}` } }

export default function RepDashboard() {
  const [data, setData] = useState({ myLeads: [], pendingFollowUps: [] })
  useEffect(() => {
    axios.get('/api/dashboard/rep', { headers: authHeaders() }).then(res => setData(res.data))
  }, [])
  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-semibold">My Dashboard</h1>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded shadow p-4">
          <h2 className="font-medium mb-2">My Assigned Leads</h2>
          <ul className="space-y-1 max-h-80 overflow-auto">
            {data.myLeads.map(l => <li key={l._id}>{l.name} - {l.leadStatus}</li>)}
          </ul>
        </div>
        <div className="bg-white rounded shadow p-4">
          <h2 className="font-medium mb-2">Pending Follow-ups</h2>
          <ul className="space-y-1 max-h-80 overflow-auto">
            {data.pendingFollowUps.map(l => <li key={l._id}>{l.name} - {new Date(l.followUpAt).toLocaleString()}</li>)}
          </ul>
        </div>
      </div>
    </div>
  )
}


