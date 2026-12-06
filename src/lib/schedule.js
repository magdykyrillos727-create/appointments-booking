export const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
export const SLOT_STEP = 30 // minutes between offered start times

export function toMinutes(hhmm) {
  const [h, m] = String(hhmm || '0:0').split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export function toHHMM(minutes) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function formatTime(hhmm) {
  const total = toMinutes(hhmm)
  const h24 = Math.floor(total / 60)
  const m = total % 60
  const suffix = h24 < 12 ? 'ص' : 'م'
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

export function dayOfWeek(dateString) {
  return new Date(`${dateString}T00:00:00`).getDay()
}

export function todayString(offsetDays = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function formatDateLabel(dateString) {
  const date = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateString
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  }).format(date)
}

/** Bookings on a date that still hold their slot. */
export function activeBookings(bookings, date) {
  return bookings.filter((booking) => booking.date === date && booking.status !== 'canceled')
}

function overlaps(startA, endA, startB, endB) {
  return startA < endB && startB < endA
}

/**
 * Every start time that fits the service inside working hours without
 * colliding with an existing booking. Past times are dropped for today.
 */
export function availableSlots({ date, service, hours, bookings }) {
  if (!service) return []
  const day = hours[dayOfWeek(date)]
  if (!day || day.closed) return []

  const open = toMinutes(day.open)
  const close = toMinutes(day.close)
  const busy = activeBookings(bookings, date).map((booking) => ({
    start: toMinutes(booking.time),
    end: toMinutes(booking.time) + (booking.minutes || 30)
  }))

  const now = new Date()
  const isToday = date === todayString()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  const slots = []
  for (let start = open; start + service.minutes <= close; start += SLOT_STEP) {
    if (isToday && start <= nowMinutes) continue
    const end = start + service.minutes
    const clash = busy.some((slot) => overlaps(start, end, slot.start, slot.end))
    if (!clash) slots.push(toHHMM(start))
  }
  return slots
}

/** WhatsApp "click to chat" link with the confirmation text ready to send. */
export function whatsappLink(booking, businessName) {
  const digits = String(booking.phone || '').replace(/\D/g, '')
  const international = digits.startsWith('0') ? `20${digits.slice(1)}` : digits
  const text =
    `مرحباً ${booking.customerName}،\n` +
    `تم تأكيد موعدك في ${businessName}.\n` +
    `الخدمة: ${booking.serviceName}\n` +
    `التاريخ: ${formatDateLabel(booking.date)}\n` +
    `الوقت: ${formatTime(booking.time)}\n` +
    `المدة: ${booking.minutes} دقيقة\n` +
    `للتأكيد أو التعديل رد على هذه الرسالة.`
  return {
    text,
    url: international ? `https://wa.me/${international}?text=${encodeURIComponent(text)}` : ''
  }
}
