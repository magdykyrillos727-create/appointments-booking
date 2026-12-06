import { useMemo, useState } from 'react'
import { availableSlots, formatDateLabel, formatTime, todayString, whatsappLink } from '../lib/schedule.js'

const EMPTY = { name: '', phone: '', notes: '' }

export default function BookingForm({ services, hours, bookings, businessName, onCreate }) {
  const [serviceId, setServiceId] = useState(services[0]?.id || '')
  const [date, setDate] = useState(todayString())
  const [time, setTime] = useState('')
  const [customer, setCustomer] = useState(EMPTY)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(null)

  const service = services.find((item) => item.id === serviceId)
  const slots = useMemo(
    () => availableSlots({ date, service, hours, bookings }),
    [date, service, hours, bookings]
  )

  const reset = () => {
    setCreated(null)
    setTime('')
    setCustomer(EMPTY)
    setError('')
  }

  const submit = (event) => {
    event.preventDefault()
    if (!service) return setError('اختر الخدمة أولاً')
    if (!time) return setError('اختر وقتاً متاحاً')
    if (!customer.name.trim()) return setError('اكتب اسم العميل')
    if (customer.phone.replace(/\D/g, '').length < 10) return setError('رقم الهاتف غير صحيح')

    const booking = onCreate({
      serviceId: service.id,
      serviceName: service.name,
      minutes: service.minutes,
      price: service.price,
      date,
      time,
      customerName: customer.name.trim(),
      phone: customer.phone.trim(),
      notes: customer.notes.trim()
    })
    setCreated(booking)
    setError('')
  }

  if (created) {
    const message = whatsappLink(created, businessName)
    return (
      <section className="card success-card">
        <span className="success-mark" aria-hidden="true">
          ✓
        </span>
        <h2>تم تسجيل الموعد</h2>
        <p className="muted">
          {created.customerName} — {created.serviceName}
        </p>
        <p className="success-when">
          {formatDateLabel(created.date)} · {formatTime(created.time)}
        </p>
        <div className="success-actions">
          <a className="btn btn-whatsapp" href={message.url} target="_blank" rel="noreferrer">
            إرسال التأكيد على واتساب
          </a>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => navigator.clipboard?.writeText(message.text)}
          >
            نسخ نص التأكيد
          </button>
          <button type="button" className="btn btn-ghost" onClick={reset}>
            حجز موعد آخر
          </button>
        </div>
      </section>
    )
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2 className="card-title">حجز موعد جديد</h2>

      <p className="label">الخدمة</p>
      <div className="service-grid">
        {services.map((item) => (
          <button
            type="button"
            key={item.id}
            className={item.id === serviceId ? 'service-card active' : 'service-card'}
            onClick={() => {
              setServiceId(item.id)
              setTime('')
            }}
          >
            <strong>{item.name}</strong>
            <span>
              {item.minutes} دقيقة · {item.price} ج.م
            </span>
          </button>
        ))}
      </div>

      <label className="field">
        <span className="field-label">التاريخ</span>
        <input
          type="date"
          value={date}
          min={todayString()}
          onChange={(event) => {
            setDate(event.target.value)
            setTime('')
          }}
        />
      </label>

      <p className="label">
        الأوقات المتاحة <span className="muted">— {formatDateLabel(date)}</span>
      </p>
      {slots.length === 0 ? (
        <p className="empty-slots">لا توجد أوقات متاحة في هذا اليوم. جرّب يوماً آخر.</p>
      ) : (
        <div className="slot-grid">
          {slots.map((slot) => (
            <button
              type="button"
              key={slot}
              className={slot === time ? 'slot active' : 'slot'}
              onClick={() => setTime(slot)}
            >
              {formatTime(slot)}
            </button>
          ))}
        </div>
      )}

      <div className="grid-2">
        <label className="field">
          <span className="field-label">اسم العميل</span>
          <input
            value={customer.name}
            placeholder="الاسم بالكامل"
            onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
          />
        </label>
        <label className="field">
          <span className="field-label">رقم الهاتف</span>
          <input
            type="tel"
            inputMode="tel"
            value={customer.phone}
            placeholder="01xxxxxxxxx"
            onChange={(event) => setCustomer({ ...customer, phone: event.target.value })}
          />
        </label>
      </div>

      <label className="field">
        <span className="field-label">ملاحظات (اختياري)</span>
        <input
          value={customer.notes}
          placeholder="أي تفاصيل يحتاجها الفريق"
          onChange={(event) => setCustomer({ ...customer, notes: event.target.value })}
        />
      </label>

      {error ? <p className="error">{error}</p> : null}

      <button type="submit" className="btn btn-primary btn-block">
        تأكيد الحجز
      </button>
    </form>
  )
}
