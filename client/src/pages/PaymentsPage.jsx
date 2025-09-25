import { useState } from 'react'
import axios from 'axios'

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('token')}` } }

export default function PaymentsPage() {
  const [customerId, setCustomerId] = useState('')
  const [amount, setAmount] = useState('499')
  const [qr, setQr] = useState('')
  const [history, setHistory] = useState([])

  async function loadHistory() {
    if (!customerId) return
    const res = await axios.get(`/api/payments/${customerId}`, { headers: authHeaders() })
    setHistory(res.data)
  }

  async function generateQR() {
    try {
      const res = await axios.post(`/api/payments/${customerId}/qr`, { amount, note: 'CRM Payment' }, { headers: authHeaders() })
      setQr(res.data.qr)
    } catch (e) {
      alert(e.response?.data?.error || 'Failed to generate QR')
    }
  }

  async function markPaid() {
    await axios.post(`/api/payments/${customerId}/mark-paid`, { amount, method: 'upi' }, { headers: authHeaders() })
    loadHistory()
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Payments</h1>
      <div className="flex gap-2 items-center">
        <input className="border rounded px-3 py-2" placeholder="Customer ID" value={customerId} onChange={e=>setCustomerId(e.target.value)} />
        <input className="border rounded px-3 py-2 w-28" placeholder="Amount" value={amount} onChange={e=>setAmount(e.target.value)} />
        <button onClick={generateQR} className="bg-blue-600 text-white px-3 py-2 rounded">Generate UPI QR</button>
        <button onClick={markPaid} className="bg-green-600 text-white px-3 py-2 rounded">Mark as Paid</button>
        <button onClick={loadHistory} className="border px-3 py-2 rounded">Load History</button>
      </div>
      {qr && <div className="bg-white rounded shadow p-4 space-y-2">
        <div className="text-sm text-gray-600">Scan to Pay</div>
        <img src={qr} alt="UPI QR" className="w-56 h-56" />
      </div>}
      <div className="bg-white rounded shadow p-4">
        <h2 className="font-medium mb-2">Payment History</h2>
        <ul className="space-y-1">
          {history.map(h => <li key={h._id}>{h.amount} {h.currency} - {h.status} ({new Date(h.createdAt).toLocaleString()})</li>)}
        </ul>
      </div>
    </div>
  )
}


