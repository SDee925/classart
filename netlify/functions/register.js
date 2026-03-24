const { neon } = require('@neondatabase/serverless')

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

  const sql = neon(process.env.DATABASE_URL)

  // Create table if it doesn't exist yet
  await sql`
    CREATE TABLE IF NOT EXISTS registrations (
      id        BIGSERIAL PRIMARY KEY,
      name      TEXT NOT NULL,
      phone     TEXT NOT NULL,
      email     TEXT NOT NULL,
      tickets   TEXT NOT NULL,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `

  const [row] = await sql`
    INSERT INTO registrations (name, phone, email, tickets)
    VALUES (${name}, ${phone}, ${email}, ${ticketType})
    RETURNING *
  `

  return {
    statusCode: 201,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Registration successful', registration: row }),
  }
}
