import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { downloadGet } from '../lib/download'

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('token')}` } }

export default function CustomersPage() {
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const limit = 50

  const params = useMemo(() => ({ q, status, page, limit }), [q, status, page])

  useEffect(() => {
    axios.get('/api/customers', { headers: authHeaders(), params }).then(res => {
      setItems(res.data.items); setTotal(res.data.total)
    })
  }, [params])

  async function handleCreate() {
    const name = prompt('Name?')
    if (!name) return
    await axios.post('/api/customers', { name }, { headers: authHeaders() })
    setPage(1)
  }

  async function handleDelete(id) {
    if (!confirm('Delete?')) return
    await axios.delete(`/api/customers/${id}`, { headers: authHeaders() })
    setItems(items.filter(i => i._id !== id))
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center gap-2">
        <input placeholder="Search" className="border rounded px-3 py-2" value={q} onChange={e=>setQ(e.target.value)} />
        <select className="border rounded px-3 py-2" value={status} onChange={e=>setStatus(e.target.value)}>
          <option value="">All</option>
          {['Cold','Lukewarm','Hot','Express','Paid'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <button onClick={handleCreate} className="bg-green-600 text-white px-3 py-2 rounded">Add</button>
        <button className="bg-gray-200 px-3 py-2 rounded" onClick={()=>downloadGet(`/export/csv?status=${encodeURIComponent(status)}&q=${encodeURIComponent(q)}`, 'leads.csv')}>Export CSV</button>
        <button className="bg-gray-200 px-3 py-2 rounded" onClick={()=>downloadGet(`/export/pdf?status=${encodeURIComponent(status)}&q=${encodeURIComponent(q)}`, 'leads.pdf')}>Export PDF</button>
        <button className="bg-gray-200 px-3 py-2 rounded" onClick={()=>downloadGet(`/export/template`, 'leads_template.csv')}>Download CSV Template</button>
        <label className="border px-3 py-2 rounded cursor-pointer">
          Import CSV
          <input type="file" accept=".csv" className="hidden" onChange={async (e)=>{
            const file=e.target.files?.[0]; if(!file) return; const form=new FormData(); form.append('file', file)
            await axios.post('/api/import/csv', form, { headers: { ...authHeaders(), 'Content-Type': 'multipart/form-data' } })
            setPage(1)
          }} />
        </label>
      </div>
      <div className="bg-white rounded shadow divide-y">
        {items.map(c => (
          <div key={c._id} className="p-3 flex items-center justify-between">
            <div>
              <div className="font-medium">{c.name} <StatusBadge status={c.leadStatus} /></div>
              <div className="text-sm text-gray-600">{c.email || ''} {c.phone || ''}</div>
            </div>
            <div className="flex gap-2">
              <button onClick={()=>handleDelete(c._id)} className="text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <button disabled={page<=1} onClick={()=>setPage(page-1)} className="px-3 py-1 border rounded">Prev</button>
        <div className="text-sm self-center">Page {page} • Total {total}</div>
        <button disabled={(page*limit)>=total} onClick={()=>setPage(page+1)} className="px-3 py-1 border rounded">Next</button>
      </div>
    </div>
  )
}

function StatusBadge({ status }) {
  const color = status === 'Cold' ? 'bg-red-100 text-red-700'
    : status === 'Lukewarm' ? 'bg-orange-100 text-orange-700'
    : status === 'Hot' ? 'bg-yellow-100 text-yellow-800'
    : status === 'Express' ? 'bg-blue-100 text-blue-700'
    : status === 'Paid' ? 'bg-green-100 text-green-700'
    : 'bg-gray-100 text-gray-700'
  return <span className={`text-xs px-2 py-0.5 rounded ${color}`}>{status}</span>
}


