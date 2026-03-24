import { useState } from 'react'
import './App.css'

const EVENT = {
  title: 'Cowboy & Cowgirl\nHat Paint Event',
  date: 'May 3, 2026',
  time: '11 AM – 1 PM',
  location: "Willy's Bagels",
  address: '390 West Country Club Drive\nBrentwood, CA 94513',
  description: 'Paint your own cowboy or cowgirl hat and take home a one-of-a-kind creation. Open to local youth and adults.',
  contact: 'Ashley',
  phone: '925-917-4485',
  rsvpDeadline: 'April 1, 2026',
}

const TICKETS = [
  { type: 'Adult', price: 55 },
  { type: 'Child', price: 35 },
]

const PAYMENT = {
  venmo: '@placeholder-venmo',
  cashapp: '$placeholder-cashapp',
}

type Step = 'details' | 'payment' | 'info' | 'done'

export default function App() {
  const [adultQty, setAdultQty] = useState(0)
  const [childQty, setChildQty] = useState(0)
  const [step, setStep] = useState<Step>('details')
  const [form, setForm] = useState({ name: '', phone: '', email: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const total = adultQty * 55 + childQty * 35
  const hasTickets = total > 0

  function changeQty(type: 'Adult' | 'Child', delta: number) {
    if (type === 'Adult') setAdultQty(q => Math.max(0, q + delta))
    else setChildQty(q => Math.max(0, q + delta))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.phone || !form.email) {
      setError('All fields are required.')
      return
    }
    setSubmitting(true)
    setError('')
    const ticketSummary = [
      adultQty > 0 ? `${adultQty}x Adult` : '',
      childQty > 0 ? `${childQty}x Child` : '',
    ].filter(Boolean).join(', ')

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL ?? ''}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          ticketType: `${ticketSummary} — $${total}`,
        }),
      })
      if (!res.ok) throw new Error('Registration failed')
      setStep('done')
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (step === 'done') {
    return (
      <div className="page">
        <div className="confirmation-screen">
          <div className="confirm-icon">✓</div>
          <h2>You're In!</h2>
          <p>See you May 3rd at Willy's Bagels.</p>
          <p className="sub">Questions? Call/text Ashley at <a href="tel:9259174485">925-917-4485</a></p>
        </div>
      </div>
    )
  }

  return (
    <div className="page">

      {/* Hero Banner */}
      <div className="hero-banner">
        <img src="/hero.jpg" alt="Cowboy hat art" className="hero-img" />
        <div className="hero-overlay">
          <h1 className="hero-title">Cowboy &amp; Cowgirl<br />Hat Paint Event</h1>
          <div className="hero-chips">
            <span className="chip">📍 Willy's Bagels</span>
            <span className="chip">📅 May 3, 2026</span>
            <span className="chip">🕐 11 AM – 1 PM</span>
          </div>
        </div>
      </div>

      {/* Event Info */}
      <div className="card">
        <p className="description">{EVENT.description}</p>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Location</span>
            <span className="info-value">{EVENT.address}</span>
          </div>
          <div className="info-item">
            <span className="info-label">RSVP Deadline</span>
            <span className="info-value">{EVENT.rsvpDeadline}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Questions?</span>
            <span className="info-value">Call/text {EVENT.contact} at <a href={`tel:${EVENT.phone.replace(/-/g,'')}`}>{EVENT.phone}</a></span>
          </div>
        </div>
      </div>

      {/* Ticket Selection */}
      <div className="card">
        <h2>Select Tickets</h2>
        {TICKETS.map(t => (
          <div key={t.type} className="ticket-row">
            <div className="ticket-info">
              <span className="ticket-type">{t.type}</span>
              <span className="ticket-price">${t.price} per person</span>
            </div>
            <div className="qty-control">
              <button onClick={() => changeQty(t.type as 'Adult' | 'Child', -1)} aria-label="decrease">−</button>
              <span>{t.type === 'Adult' ? adultQty : childQty}</span>
              <button onClick={() => changeQty(t.type as 'Adult' | 'Child', 1)} aria-label="increase">+</button>
            </div>
          </div>
        ))}

        {hasTickets && (
          <div className="order-summary">
            {adultQty > 0 && <div className="summary-line"><span>{adultQty}x Adult</span><span>${adultQty * 55}</span></div>}
            {childQty > 0 && <div className="summary-line"><span>{childQty}x Child</span><span>${childQty * 35}</span></div>}
            <div className="summary-total"><span>Total Due</span><span>${total}</span></div>
          </div>
        )}

        {hasTickets && step === 'details' && (
          <button className="btn-primary" onClick={() => setStep('payment')}>
            Continue to Payment →
          </button>
        )}
      </div>

      {/* Payment */}
      {(step === 'payment' || step === 'info') && (
        <div className="card">
          <h2>Pay ${total}</h2>
          <p className="pay-instructions">Send payment using Venmo or Cash App, then complete your registration below.</p>
          <div className="payment-options">
            <div className="pay-method">
              <div className="pay-logo venmo-logo">Venmo</div>
              <div className="qr-placeholder">QR<br/>Placeholder</div>
              <div className="pay-handle">{PAYMENT.venmo}</div>
            </div>
            <div className="pay-divider">or</div>
            <div className="pay-method">
              <div className="pay-logo cashapp-logo">Cash App</div>
              <div className="qr-placeholder">QR<br/>Placeholder</div>
              <div className="pay-handle">{PAYMENT.cashapp}</div>
            </div>
          </div>
          {step === 'payment' && (
            <button className="btn-primary" onClick={() => setStep('info')}>
              I've Paid — Confirm My Spot →
            </button>
          )}
        </div>
      )}

      {/* Registration Form */}
      {step === 'info' && (
        <div className="card">
          <h2>Your Info</h2>
          <form onSubmit={handleSubmit} className="reg-form">
            <label>
              Full Name
              <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Jane Smith" />
            </label>
            <label>
              Phone
              <input type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="(925) 000-0000" />
            </label>
            <label>
              Email
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="jane@email.com" />
            </label>
            {error && <p className="error">{error}</p>}
            <button className="btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Submitting…' : 'Confirm Registration'}
            </button>
          </form>
        </div>
      )}

      {/* Flyer */}
      <div className="flyer-section">
        <p className="flyer-label">Event Flyer</p>
        <img src="/flyer.jpg" alt="Event flyer" className="flyer-img" />
      </div>

      <footer className="page-footer">
        <p>© 2026 · Questions? Call/text Ashley at <a href="tel:9259174485">925-917-4485</a></p>
      </footer>
    </div>
  )
}
