import { useEffect, useState } from 'react'
import axios from 'axios'
import { Bar } from 'react-chartjs-2'
import { Chart, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from 'chart.js'
Chart.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('token')}` } }

export default function AdminDashboard() {
  const [data, setData] = useState({ byStatus: [], perRep: [], conversion: { express: 0, total: 0 } })

  useEffect(() => {
    axios.get('/api/dashboard/admin', { headers: authHeaders() }).then(res => setData(res.data))
  }, [])

  const statusLabels = data.byStatus.map(s => s._id)
  const statusCounts = data.byStatus.map(s => s.count)
  const colorMap = {
    'Cold': 'rgba(239,68,68,0.7)',
    'Lukewarm': 'rgba(249,115,22,0.7)',
    'Hot': 'rgba(234,179,8,0.7)',
    'Express': 'rgba(59,130,246,0.7)',
    'Paid': 'rgba(34,197,94,0.7)'
  }
  const backgroundColors = data.byStatus.map(s => colorMap[s._id] || '#93c5fd')

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded shadow p-4">
          <h2 className="font-medium mb-2">Leads by Category</h2>
          <Bar data={{ labels: statusLabels, datasets: [{ label: 'Leads', data: statusCounts, backgroundColor: backgroundColors }] }} />
        </div>
        <div className="bg-white rounded shadow p-4">
          <h2 className="font-medium mb-2">Leads per Sales Rep</h2>
          <ul className="space-y-1">
            {data.perRep.map(r => (
              <li key={r.userId}>{r.name} - {r.count}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="bg-white rounded shadow p-4">
        <h2 className="font-medium mb-2">Conversion Overview</h2>
        <div>Express leads: <strong>{data.conversion.express}</strong> / {data.conversion.total}</div>
      </div>
    </div>
  )
}


