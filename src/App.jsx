import { useEffect, useState } from 'react'
import BookingForm from './components/BookingForm.jsx'
import DayView from './components/DayView.jsx'
import Settings from './components/Settings.jsx'
import { loadState, saveState, uid } from './lib/store.js'
import { formatDateLabel, todayString } from './lib/schedule.js'

export default function App() {
  const [state, setState] = useState(loadState)
  const [tab, setTab] = useState('book')

  useEffect(() => saveState(state), [state])

  const createBooking = (data) => {
    const booking = {
      ...data,
      id: uid('bk'),
      status: 'confirmed',
      createdAt: new Date().toISOString()
    }
    setState((prev) => ({ ...prev, bookings: [...prev.bookings, booking] }))
    return booking
  }

  const setStatus = (id, status) =>
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((booking) => (booking.id === id ? { ...booking, status } : booking))
    }))

  const todayCount = state.bookings.filter(
    (booking) => booking.date === todayString() && booking.status !== 'canceled'
  ).length

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>{state.businessName}</h1>
          <p>{formatDateLabel(todayString())}</p>
        </div>
        <div className="header-badge">
          <strong>{todayCount}</strong>
          <span>مواعيد اليوم</span>
        </div>
      </header>

      <main>
        {tab === 'book' && (
          <BookingForm
            services={state.services}
            hours={state.hours}
            bookings={state.bookings}
            businessName={state.businessName}
            onCreate={createBooking}
          />
        )}
        {tab === 'day' && (
          <DayView bookings={state.bookings} businessName={state.businessName} onStatus={setStatus} />
        )}
        {tab === 'settings' && <Settings state={state} onChange={setState} />}
      </main>

      <nav className="bottom-nav" aria-label="التنقل">
        <button type="button" className={tab === 'book' ? 'nav-item active' : 'nav-item'} onClick={() => setTab('book')}>
          <span className="nav-icon" aria-hidden="true">
            ＋
          </span>
          حجز
        </button>
        <button type="button" className={tab === 'day' ? 'nav-item active' : 'nav-item'} onClick={() => setTab('day')}>
          <span className="nav-icon" aria-hidden="true">
            ☰
          </span>
          المواعيد
        </button>
        <button
          type="button"
          className={tab === 'settings' ? 'nav-item active' : 'nav-item'}
          onClick={() => setTab('settings')}
        >
          <span className="nav-icon" aria-hidden="true">
            ⚙
          </span>
          الإعدادات
        </button>
      </nav>
    </div>
  )
}
