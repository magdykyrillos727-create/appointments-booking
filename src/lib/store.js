import { todayString } from './schedule.js'

// Everything is kept in the browser's localStorage under one key.
const KEY = 'appointments:v1'

const WEEK = {
  0: { open: '10:00', close: '20:00', closed: false },
  1: { open: '10:00', close: '22:00', closed: false },
  2: { open: '10:00', close: '22:00', closed: false },
  3: { open: '10:00', close: '22:00', closed: false },
  4: { open: '10:00', close: '22:00', closed: false },
  5: { open: '14:00', close: '22:00', closed: false },
  6: { open: '10:00', close: '20:00', closed: false }
}

function seed() {
  const today = todayString()
  const tomorrow = todayString(1)
  return {
    businessName: 'صالون النخبة',
    services: [
      { id: 'sv-haircut', name: 'حلاقة شعر', minutes: 30, price: 100 },
      { id: 'sv-beard', name: 'تهذيب ذقن', minutes: 20, price: 60 },
      { id: 'sv-facial', name: 'تنظيف بشرة', minutes: 45, price: 150 },
      { id: 'sv-dye', name: 'صبغة شعر', minutes: 60, price: 250 }
    ],
    hours: WEEK,
    bookings: [
      {
        id: 'bk-demo-1',
        date: today,
        time: '12:00',
        serviceId: 'sv-haircut',
        serviceName: 'حلاقة شعر',
        minutes: 30,
        price: 100,
        customerName: 'محمود عبد الرحمن',
        phone: '01012345678',
        notes: '',
        status: 'confirmed',
        createdAt: new Date().toISOString()
      },
      {
        id: 'bk-demo-2',
        date: today,
        time: '14:30',
        serviceId: 'sv-facial',
        serviceName: 'تنظيف بشرة',
        minutes: 45,
        price: 150,
        customerName: 'أحمد سيد',
        phone: '01198765432',
        notes: 'بشرة حساسة',
        status: 'confirmed',
        createdAt: new Date().toISOString()
      },
      {
        id: 'bk-demo-3',
        date: tomorrow,
        time: '16:00',
        serviceId: 'sv-dye',
        serviceName: 'صبغة شعر',
        minutes: 60,
        price: 250,
        customerName: 'كريم فؤاد',
        phone: '01255556666',
        notes: '',
        status: 'confirmed',
        createdAt: new Date().toISOString()
      }
    ]
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seed()
    const parsed = JSON.parse(raw)
    return {
      businessName: parsed.businessName || 'صالون النخبة',
      services: parsed.services || seed().services,
      hours: parsed.hours || WEEK,
      bookings: parsed.bookings || []
    }
  } catch {
    return seed()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // private mode or full storage: the app keeps working for this session
  }
}

export function uid(prefix = 'id') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}
