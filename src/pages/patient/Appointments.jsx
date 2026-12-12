import { useState } from 'react'
import { useLocation } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import DataState from "../../components/DataState.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { combineDateTime, formatDate, formatTime } from "../../utils/format.js";
import { specialtyLabel } from "../../utils/specialties.js";
import "../../styles/patient/Appointments.css";

const STATUS = {
  scheduled: { cls: 'confirmed', en: 'Scheduled', ar: 'مجدول' },
  completed: { cls: 'confirmed', en: 'Completed', ar: 'مكتمل' },
  cancelled: { cls: 'cancelled', en: 'Cancelled', ar: 'ملغي' },
}
const emptyForm = { specialty: '', doctor: '', date: '', time: '', reason: '' }

function Appointments() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const location = useLocation();

  const [showModal, setShowModal] = useState(Boolean(location.state?.openBooking || location.state?.doctorId))
  const [cancelId, setCancelId] = useState(null)
  const [formData, setFormData] = useState({ ...emptyForm, doctor: location.state?.doctorId || '' })
  const { run, busy, error, setError } = useAction()

  const list = useApi(() => api.get('/me/appointments?limit=100&sort=date'), [])
  // every active doctor on the platform: the patient picks a specialty, then a doctor (booking links the doctor to him)
  const directory = useApi(() => api.get('/me/doctors'), [])

  const appointments = list.data?.data.appointments ?? []
  const doctors = directory.data?.data.doctors ?? []
  const specialties = [...new Set(doctors.map((d) => d.specialty).filter(Boolean))].sort()
  const doctorsOfSpecialty = doctors.filter((d) => !formData.specialty || d.specialty === formData.specialty)
  const upcomingCount = appointments.filter((item) => item.status === 'scheduled' && new Date(item.date) >= new Date()).length

  const closeModal = () => { setShowModal(false); setFormData(emptyForm); setError('') }

  async function handleSubmit(event) {
    event.preventDefault()
    const done = await run(async () => {
      await api.post('/me/appointments', { doctor: formData.doctor, date: combineDateTime(formData.date, formData.time), reason: formData.reason || undefined })
      return true
    })
    if (done) { closeModal(); list.reload() }
  }

  async function confirmCancel() {
    const done = await run(() => api.patch(`/me/appointments/${cancelId}`, { status: 'cancelled' }))
    if (done) { setCancelId(null); list.reload() }
  }

  return (
    <div className="appointments-page" dir={dir} data-bs-theme={theme}>
      <header className="appointments-header">
        <div>
          <h1>{isArabic ? 'مواعيدي الطبية' : 'My Appointments'}</h1>
          <p>{isArabic ? 'تابع مواعيدك الطبية القادمة' : 'Manage your upcoming medical appointments'}</p>
        </div>
        <button className="add-appointment-btn" onClick={() => setShowModal(true)}>
          <i className="bi bi-plus-lg" aria-hidden="true" />
          {isArabic ? 'احجز موعد جديد' : 'Book New Appointment'}
        </button>
      </header>

      <section className="appointments-summary">
        <div className="appointment-summary-card">
          <i className="bi bi-calendar3" aria-hidden="true" />
          <div><h3>{appointments.length}</h3><p>{isArabic ? 'إجمالي المواعيد' : 'Total Appointments'}</p></div>
        </div>
        <div className="appointment-summary-card">
          <i className="bi bi-clock" aria-hidden="true" />
          <div><h3>{upcomingCount}</h3><p>{isArabic ? 'المواعيد القادمة' : 'Upcoming Appointments'}</p></div>
        </div>
      </section>

      <section className="appointments-list">
        <h2>{isArabic ? 'كل المواعيد' : 'All Appointments'}</h2>
        <DataState loading={list.loading} error={list.error} onRetry={list.reload}>
          {appointments.length === 0 && <div className="appointments-empty">{isArabic ? 'لا توجد مواعيد حاليًا' : 'There are no appointments'}</div>}
          {appointments.map((appointment) => {
            const status = STATUS[appointment.status]
            return (
              <div className="appointment-card" key={appointment.id}>
                <div className="appointment-date-icon"><i className="bi bi-calendar3" aria-hidden="true" /></div>
                <div className="appointment-details">
                  <h3>{appointment.doctorInfo?.name}</h3>
                  <p className="appointment-specialty">
                    <i className="bi bi-person-heart" aria-hidden="true" />
                    {appointment.doctorInfo?.specialty || (isArabic ? 'طبيب' : 'Doctor')}
                  </p>
                  <div className="appointment-meta">
                    <span><i className="bi bi-calendar3" aria-hidden="true" />{formatDate(appointment.date, lang)}</span>
                    <span><i className="bi bi-clock" aria-hidden="true" />{formatTime(appointment.date, lang)}</span>
                    {appointment.reason && <span><i className="bi bi-chat-left-text" aria-hidden="true" />{appointment.reason}</span>}
                  </div>
                </div>
                <div className="appointment-actions">
                  <span className={`appointment-status ${status.cls}`}>{isArabic ? status.ar : status.en}</span>
                  {appointment.status === 'scheduled' && (
                    <button className="cancel-booking-btn" onClick={() => setCancelId(appointment.id)}>
                      <i className="bi bi-x-lg" aria-hidden="true" />
                      {isArabic ? 'إلغاء الحجز' : 'Cancel'}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </DataState>
      </section>

      {showModal && (
        <div className="appointment-modal-overlay" onClick={closeModal}>
          <div className="appointment-modal" dir={dir} data-bs-theme={theme} onClick={(event) => event.stopPropagation()}>
            <div className="appointment-modal-header">
              <div>
                <h2>{isArabic ? 'حجز موعد جديد' : 'Book New Appointment'}</h2>
                <p>{isArabic ? 'اختر التخصص ثم الطبيب وحدد الموعد' : 'Choose a specialty, then a doctor, and pick a time'}</p>
              </div>
              <button type="button" className="close-modal-btn" onClick={closeModal}><i className="bi bi-x-lg" aria-hidden="true" /></button>
            </div>

            {directory.data && doctors.length === 0 ? (
              <p className="text-center py-4">
                {isArabic ? 'لا يوجد أطباء متاحون حالياً.' : 'No doctors are available right now.'}
              </p>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="appointment-form-group">
                  <label>{isArabic ? 'التخصص' : 'Specialty'}</label>
                  <select value={formData.specialty} onChange={(e) => setFormData({ ...formData, specialty: e.target.value, doctor: '' })}>
                    <option value="">{isArabic ? 'كل التخصصات' : 'All specialties'}</option>
                    {specialties.map((item) => <option key={item} value={item}>{specialtyLabel(item, isArabic)}</option>)}
                  </select>
                </div>
                <div className="appointment-form-group">
                  <label>{isArabic ? 'الطبيب' : 'Doctor'}</label>
                  <select value={formData.doctor} onChange={(e) => setFormData({ ...formData, doctor: e.target.value })} required>
                    <option value="">{isArabic ? 'اختر الطبيب' : 'Select Doctor'}</option>
                    {(formData.specialty ? [formData.specialty] : specialties).map((spec) => (
                      <optgroup key={spec} label={specialtyLabel(spec, isArabic)}>
                        {doctorsOfSpecialty.filter((d) => d.specialty === spec).map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div className="appointment-form-row">
                  <div className="appointment-form-group">
                    <label>{isArabic ? 'تاريخ الموعد' : 'Appointment Date'}</label>
                    <input type="date" min={new Date().toLocaleDateString('en-CA')} value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} required />
                  </div>
                  <div className="appointment-form-group">
                    <label>{isArabic ? 'وقت الموعد' : 'Appointment Time'}</label>
                    <input type="time" value={formData.time} onChange={(e) => setFormData({ ...formData, time: e.target.value })} required />
                  </div>
                </div>
                <div className="appointment-form-group">
                  <label>{isArabic ? 'سبب الزيارة (اختياري)' : 'Reason (optional)'}</label>
                  <input type="text" maxLength={300} value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} />
                </div>
                {error && <p className="text-danger mb-2" role="alert">{error}</p>}
                <div className="appointment-form-actions">
                  <button type="button" className="cancel-appointment-btn" onClick={closeModal}>{isArabic ? 'إلغاء' : 'Cancel'}</button>
                  <button type="submit" className="confirm-appointment-btn" disabled={busy}>{isArabic ? 'تأكيد الحجز' : 'Confirm Booking'}</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {cancelId && (
        <div className="appointment-confirm-overlay" onClick={() => setCancelId(null)}>
          <div className="appointment-confirm-modal" dir={dir} data-bs-theme={theme} onClick={(event) => event.stopPropagation()}>
            <div className="confirm-icon"><i className="bi bi-exclamation-triangle" aria-hidden="true" /></div>
            <h2>{isArabic ? 'إلغاء الموعد؟' : 'Cancel Appointment?'}</h2>
            <p>{isArabic ? 'هل أنت متأكد أنك تريد إلغاء هذا الموعد؟' : 'Are you sure you want to cancel this appointment?'}</p>
            {error && <p className="text-danger" role="alert">{error}</p>}
            <div className="confirm-modal-actions">
              <button className="confirm-back-btn" onClick={() => setCancelId(null)}>{isArabic ? 'رجوع' : 'Back'}</button>
              <button className="confirm-action-btn" onClick={confirmCancel} disabled={busy}>{isArabic ? 'نعم، إلغاء الموعد' : 'Yes, Cancel'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Appointments
