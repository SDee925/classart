const { getStore } = require('@netlify/blobs')

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' }
  }

  let body
  try {
    body = JSON.parse(event.body)
  } catch {
    return { statusCode: 400, body: JSON.stringify({ message: 'Invalid request body' }) }
  }

  const { name, phone, email, ticketType } = body

  if (!name || !phone || !email || !ticketType) {
    return {
      statusCode: 400,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'All fields are required' }),
    }
  }

  const registration = {
    id: Date.now(),
    name,
    phone,
    email,
    ticketType,
    date: new Date().toISOString(),
  }

  const store = getStore('registrations')
  await store.setJSON(registration.id.toString(), registration)

  return {
    statusCode: 201,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Registration successful', registration }),
  }
}
