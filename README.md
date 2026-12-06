# مواعيد — Appointments & Booking

A small booking app for a service business (salon, clinic, workshop): set your services
and working hours, book a customer into a free time slot, and send the confirmation on
WhatsApp. Arabic-first and right-to-left, built for a 390px phone and one thumb.

**Live demo:** https://magdykyrillos727-create.github.io/appointments-booking/

## What works

- Services with duration and price (add, edit, delete)
- Working hours per weekday, including closed days
- Time slots generated from the service duration, the opening hours and existing bookings,
  so two customers can never be booked into overlapping slots
- Past times are hidden for today
- Booking form with name, phone, notes and validation
- WhatsApp confirmation: a `wa.me` link with the message already written, plus a copy button
- Day view with previous/next day navigation, bookings in time order, count and expected revenue
- Mark a booking as done, cancel it, or restore it
- All data survives a reload

## Stack

- React 18 + Vite 5
- Plain CSS, Cairo font with a system fallback
- No backend, no database, no external services

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview
```

## Where the data lives

Everything is stored in `localStorage` under a single key, `appointments:v1`:
business name, services, working hours and all bookings. Nothing leaves the browser.
Clearing site data deletes it; a server or a shared database is the next step for a real
multi-device shop.

## Project structure

```
src/
  App.jsx                    state, tabs, booking creation and status changes
  components/
    BookingForm.jsx          service picker, date, available slots, customer details
    DayView.jsx              one day at a time, with status actions
    Settings.jsx             services and working hours
  lib/
    schedule.js              time helpers, slot generation, WhatsApp message
    store.js                 localStorage load/save + demo seed data
  styles.css                 mobile-first layout
```

## Notes

- The demo starts with four services, working hours for the week and a few sample
  bookings so the day view is not empty. Everything is editable in الإعدادات.
- Phone numbers are converted to international form for WhatsApp (leading `0` -> `20`),
  which is correct for Egypt. Change `whatsappLink` in `src/lib/schedule.js` for another country.
