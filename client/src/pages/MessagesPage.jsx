import { useEffect, useState } from 'react'
import axios from 'axios'

function authHeaders() { return { Authorization: `Bearer ${localStorage.getItem('token')}` } }

export default function MessagesPage() {
  const [templates, setTemplates] = useState([])
  const [to, setTo] = useState('9000010001')
  const [body, setBody] = useState('')
  const [channel, setChannel] = useState('whatsapp')

  useEffect(() => {
    axios.get('/api/messages/templates', { headers: authHeaders() }).then(res => setTemplates(res.data))
  }, [])

  function pickTemplate(id) {
    const t = templates.find(x => x._id === id)
    if (t) setBody(t.body.replaceAll('{{name}}', 'Customer'))
  }

  async function send() {
    await axios.post('/api/messages/send', { channel, to, body }, { headers: authHeaders() })
    alert('Sent (queued)')
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Messaging</h1>
      <div className="flex flex-wrap items-center gap-2">
        <select className="border rounded px-3 py-2" onChange={e=>pickTemplate(e.target.value)}>
          <option>Pick template</option>
          {templates.map(t => <option key={t._id} value={t._id}>{t.title}</option>)}
        </select>
        <select className="border rounded px-3 py-2" value={channel} onChange={e=>setChannel(e.target.value)}>
          <option value="whatsapp">WhatsApp</option>
          <option value="sms">SMS</option>
        </select>
        <input className="border rounded px-3 py-2" placeholder="Recipient" value={to} onChange={e=>setTo(e.target.value)} />
      </div>
      <textarea className="w-full border rounded p-3 min-h-[140px]" value={body} onChange={e=>setBody(e.target.value)} />
      <button onClick={send} className="bg-blue-600 text-white px-4 py-2 rounded">Send</button>
    </div>
  )
}


