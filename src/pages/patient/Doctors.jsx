import { useState } from 'react'
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import DataState from "../../components/DataState.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { specialtyLabel } from "../../utils/specialties.js";
import "../../styles/patient/Doctors.css";

const initials = (name = '') =>
  name.replace(/^(dr\.?|د\.?)\s*/i, '').split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('')

// Two tabs: every doctor on the platform grouped by specialty (to book with anyone), and "my doctors" (the ones already following the patient).
function Doctors() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const navigate = useNavigate();

  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [specialty, setSpecialty] = useState('all')

  const directory = useApi(() => api.get('/me/doctors'), [])
  const profile = useApi(() => api.get('/me/profile'), [])
  const allDoctors = directory.data?.data.doctors ?? []
  const myDoctors = profile.data?.data.patient.doctorsInfo ?? []
  const source = tab === 'all' ? allDoctors : myDoctors

  const specialties = [...new Set(source.map((d) => d.specialty).filter(Boolean))].sort()
  const text = search.trim().toLowerCase()
  const filteredDoctors = source.filter((doctor) => {
    const label = `${doctor.name} ${doctor.specialty || ''} ${specialtyLabel(doctor.specialty, true)}`.toLowerCase()
    return (!text || label.includes(text)) && (specialty === 'all' || doctor.specialty === specialty)
  })

  // group by specialty, keep the alphabetical order of the specialties
  const groups = [...new Set(filteredDoctors.map((d) => d.specialty || ''))].sort().map((name) => ({ name, doctors: filteredDoctors.filter((d) => (d.specialty || '') === name) }))

  const changeTab = (next) => { setTab(next); setSpecialty('all'); setSearch('') }
  const book = (doctor) => navigate('/patient/appointments', { state: { doctorId: doctor.id } })

  return (
    <div className="doctors-page" dir={dir} data-bs-theme={theme}>
      <div className="doctors-heading">
        <div>
          <span className="doctors-eyebrow">{isArabic ? 'الرعاية الصحية' : 'HEALTHCARE'}</span>
          <h1>{isArabic ? 'الأطباء' : 'Doctors'}</h1>
          <p>{isArabic ? 'تصفح كل التخصصات واختر الطبيب المناسب، ثم احجز موعدك.' : 'Browse every specialty, choose the right doctor, then book your appointment.'}</p>
        </div>
        <div className="doctors-heading-icon"><i className="bi bi-person-heart" aria-hidden="true" /></div>
      </div>

      <div className="doctors-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'all'} className={`doctors-tab ${tab === 'all' ? 'active' : ''}`} onClick={() => changeTab('all')}>
          <i className="bi bi-hospital" aria-hidden="true" /> {isArabic ? 'كل الأطباء' : 'All doctors'}
          <span className="doctors-tab-count">{allDoctors.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === 'mine'} className={`doctors-tab ${tab === 'mine' ? 'active' : ''}`} onClick={() => changeTab('mine')}>
          <i className="bi bi-person-check" aria-hidden="true" /> {isArabic ? 'أطبائي' : 'My doctors'}
          <span className="doctors-tab-count">{myDoctors.length}</span>
        </button>
      </div>

      <DataState loading={directory.loading || profile.loading} error={directory.error || profile.error} onRetry={() => { directory.reload(); profile.reload() }}>
        <div className="doctors-search-panel">
          <div className="doctors-search-box">
            <i className="bi bi-search" aria-hidden="true" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={isArabic ? 'ابحث باسم الطبيب أو التخصص...' : 'Search by doctor name or specialty...'} />
          </div>
          <div className="doctors-filter-box">
            <i className="bi bi-heart-pulse" aria-hidden="true" />
            <select value={specialty} onChange={(e) => setSpecialty(e.target.value)}>
              <option value="all">{isArabic ? 'كل التخصصات' : 'All Specialties'}</option>
              {specialties.map((item) => <option key={item} value={item}>{specialtyLabel(item, isArabic)}</option>)}
            </select>
          </div>
        </div>

        <div className="doctors-results-heading">
          <h2>{tab === 'all' ? (isArabic ? 'أطباء المنصة' : 'Platform doctors') : (isArabic ? 'فريق الرعاية' : 'Your Care Team')}</h2>
          <span>{filteredDoctors.length} {isArabic ? 'أطباء' : 'Doctors'}</span>
        </div>

        {filteredDoctors.length > 0 ? (
          groups.map((group) => (
            <section className="doctors-group" key={group.name || 'none'}>
              <h3 className="doctors-group-title">
                {specialtyLabel(group.name, isArabic)} <span>{group.doctors.length}</span>
              </h3>
              <div className="doctors-grid">
                {group.doctors.map((doctor) => (
                  <div className="doctor-card" key={doctor.id}>
                    <div className="doctor-card-top"><div className="doctor-avatar">{initials(doctor.name)}</div></div>
                    <h3>{doctor.name}</h3>
                    <p className="doctor-specialty">{specialtyLabel(doctor.specialty, isArabic)}</p>
                    {doctor.isMine && tab === 'all' && <span className="doctor-mine-badge"><i className="bi bi-check-circle" aria-hidden="true" /> {isArabic ? 'من أطبائي' : 'My doctor'}</span>}
                    {doctor.email && <div className="doctor-info-row"><i className="bi bi-envelope" aria-hidden="true" /><span>{doctor.email}</span></div>}
                    {doctor.phone && <div className="doctor-info-row"><i className="bi bi-telephone" aria-hidden="true" /><span dir="ltr">{doctor.phone}</span></div>}
                    <div className="doctor-card-footer">
                      <button className="doctor-book-btn" onClick={() => book(doctor)}>
                        <i className="bi bi-calendar3" aria-hidden="true" />
                        {isArabic ? 'احجز موعد' : 'Book Appointment'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="doctors-empty">
            <i className="bi bi-person-heart" aria-hidden="true" />
            <h3>{isArabic ? 'لا يوجد أطباء' : 'No Doctors Found'}</h3>
            <p>
              {source.length === 0
                ? (tab === 'mine'
                  ? (isArabic ? 'لم يتم ربط حسابك بأي طبيب بعد. احجز موعداً مع أي طبيب من تبويب "كل الأطباء".' : 'You have no doctors yet. Book an appointment with any doctor from the "All doctors" tab.')
                  : (isArabic ? 'لا يوجد أطباء متاحون حالياً.' : 'No doctors are available right now.'))
                : (isArabic ? 'جرب تغيير كلمة البحث أو التخصص.' : 'Try changing your search or specialty.')}
            </p>
          </div>
        )}
      </DataState>
    </div>
  )
}

export default Doctors
