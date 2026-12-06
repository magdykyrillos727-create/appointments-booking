import { useState } from 'react'
import { formatDateLabel, formatTime, todayString, whatsappLink } from '../lib/schedule.js'

function shiftDate(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`)
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

const STATUS_LABEL = { confirmed: 'مؤكد', done: 'تم', canceled: 'ملغي' }

export default function DayView({ bookings, businessName, onStatus }) {
  const [date, setDate] = useState(todayString())

  const dayBookings = bookings
    .filter((booking) => booking.date === date)
    .sort((a, b) => a.time.localeCompare(b.time))
  const active = dayBookings.filter((booking) => booking.status !== 'canceled')
  const revenue = active.reduce((sum, booking) => sum + Number(booking.price || 0), 0)

  return (
    <section>
      <div className="card day-nav">
        <button type="button" className="nav-arrow" onClick={() => setDate(shiftDate(date, -1))} aria-label="اليوم السابق">
          ›
        </button>
        <div className="day-current">
          <strong>{formatDateLabel(date)}</strong>
          <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </div>
        <button type="button" className="nav-arrow" onClick={() => setDate(shiftDate(date, 1))} aria-label="اليوم التالي">
          ‹
        </button>
      </div>

      <div className="stats">
        <div className="stat">
          <span>مواعيد اليوم</span>
          <strong>{active.length}</strong>
        </div>
        <div className="stat">
          <span>الإيراد المتوقع</span>
          <strong>{revenue} ج.م</strong>
        </div>
      </div>

      {dayBookings.length === 0 ? (
        <p className="empty-slots card">لا توجد مواعيد في هذا اليوم.</p>
      ) : (
        <ul className="booking-list">
          {dayBookings.map((booking) => {
            const message = whatsappLink(booking, businessName)
            return (
              <li key={booking.id} className={`booking-card ${booking.status}`}>
                <div className="booking-time">
                  <strong>{formatTime(booking.time)}</strong>
                  <span>{booking.minutes} د</span>
                </div>
                <div className="booking-body">
                  <div className="booking-top">
                    <strong>{booking.customerName}</strong>
                    <span className={`chip chip-${booking.status}`}>{STATUS_LABEL[booking.status]}</span>
                  </div>
                  <p className="muted">
                    {booking.serviceName} · {booking.price} ج.م
                  </p>
                  {booking.notes ? <p className="booking-note">{booking.notes}</p> : null}
                  <div className="booking-actions">
                    <a className="link-wa" href={message.url} target="_blank" rel="noreferrer">
                      واتساب
                    </a>
                    {booking.status !== 'done' && (
                      <button type="button" onClick={() => onStatus(booking.id, 'done')}>
                        تم
                      </button>
                    )}
                    {booking.status !== 'canceled' ? (
                      <button type="button" className="danger" onClick={() => onStatus(booking.id, 'canceled')}>
                        إلغاء
                      </button>
                    ) : (
                      <button type="button" onClick={() => onStatus(booking.id, 'confirmed')}>
                        استرجاع
                      </button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
