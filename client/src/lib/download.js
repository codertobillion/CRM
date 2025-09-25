import { api } from './api'

export async function downloadGet(url, filename) {
  const res = await api.get(url, { responseType: 'blob' })
  const blob = new Blob([res.data], { type: res.headers['content-type'] || 'application/octet-stream' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 2000)
}


