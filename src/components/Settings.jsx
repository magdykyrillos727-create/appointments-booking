import { DAY_NAMES } from '../lib/schedule.js'
import { uid } from '../lib/store.js'

export default function Settings({ state, onChange }) {
  const { businessName, services, hours } = state

  const updateService = (id, patch) =>
    onChange({
      ...state,
      services: services.map((service) => (service.id === id ? { ...service, ...patch } : service))
    })

  const addService = () =>
    onChange({
      ...state,
      services: [...services, { id: uid('sv'), name: 'خدمة جديدة', minutes: 30, price: 0 }]
    })

  const removeService = (id) =>
    onChange({ ...state, services: services.filter((service) => service.id !== id) })

  const updateDay = (day, patch) =>
    onChange({ ...state, hours: { ...hours, [day]: { ...hours[day], ...patch } } })

  return (
    <section>
      <div className="card">
        <h2 className="card-title">بيانات النشاط</h2>
        <label className="field">
          <span className="field-label">اسم النشاط (يظهر في رسالة التأكيد)</span>
          <input
            value={businessName}
            onChange={(event) => onChange({ ...state, businessName: event.target.value })}
          />
        </label>
      </div>

      <div className="card">
        <div className="card-head">
          <h2 className="card-title">الخدمات</h2>
          <button type="button" className="btn btn-ghost" onClick={addService}>
            + خدمة
          </button>
        </div>
        <div className="service-rows">
          {services.map((service) => (
            <div className="service-row" key={service.id}>
              <input
                value={service.name}
                aria-label="اسم الخدمة"
                onChange={(event) => updateService(service.id, { name: event.target.value })}
              />
              <div className="service-numbers">
                <label className="mini-field">
                  <span>دقائق</span>
                  <input
                    type="number"
                    min="5"
                    step="5"
                    value={service.minutes}
                    onChange={(event) => updateService(service.id, { minutes: Number(event.target.value) })}
                  />
                </label>
                <label className="mini-field">
                  <span>السعر</span>
                  <input
                    type="number"
                    min="0"
                    value={service.price}
                    onChange={(event) => updateService(service.id, { price: Number(event.target.value) })}
                  />
                </label>
                <button
                  type="button"
                  className="btn-icon danger"
                  onClick={() => removeService(service.id)}
                  aria-label={`حذف ${service.name}`}
                >
                  حذف
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="card-title">أوقات العمل</h2>
        <div className="hours-rows">
          {DAY_NAMES.map((name, index) => {
            const day = hours[index] || { open: '10:00', close: '20:00', closed: true }
            return (
              <div className={day.closed ? 'hours-row closed' : 'hours-row'} key={name}>
                <span className="day-name">{name}</span>
                <input
                  type="time"
                  value={day.open}
                  disabled={day.closed}
                  onChange={(event) => updateDay(index, { open: event.target.value })}
                  aria-label={`فتح ${name}`}
                />
                <input
                  type="time"
                  value={day.close}
                  disabled={day.closed}
                  onChange={(event) => updateDay(index, { close: event.target.value })}
                  aria-label={`إغلاق ${name}`}
                />
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={!day.closed}
                    onChange={(event) => updateDay(index, { closed: !event.target.checked })}
                  />
                  <span>{day.closed ? 'مغلق' : 'يعمل'}</span>
                </label>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
