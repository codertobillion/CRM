import QRCode from 'qrcode'

// Generate a UPI QR code as a data URL
export async function generateUpiQr({ amount, note }) {
  const payload = `upi://pay?pa=merchant@upi&pn=CRM%20Lite&am=${encodeURIComponent(amount)}&tn=${encodeURIComponent(note || 'Payment')}`
  const dataUrl = await QRCode.toDataURL(payload, { margin: 1, scale: 6 })
  return dataUrl
}


