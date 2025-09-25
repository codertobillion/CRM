export async function sendWhatsAppMessage({ to, body }) {
  // Placeholder for WhatsApp Business API integration
  return { id: 'wa_mock_' + Date.now(), to, body, status: 'queued' };
}

export async function sendSmsMessage({ to, body }) {
  // Placeholder for SMS gateway integration
  return { id: 'sms_mock_' + Date.now(), to, body, status: 'queued' };
}


