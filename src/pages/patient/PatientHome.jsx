
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useState, useEffect } from 'react'


import { api } from "../../services/api.js";
import "../../styles/patient/PatientHome.css";

function Dashboard() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const [appointmentsCount, setAppointmentsCount] = useState(0)
  const [labResultsCount, setLabResultsCount] = useState(0)
  const [medicationsCount, setMedicationsCount] = useState(0)



  const [totals, setTotals] = useState(null)

  // real numbers from the API (pagination.total of each list)
  useEffect(() => {
    let current = true
    Promise.all([
      api.get('/me/appointments?status=scheduled&from=' + encodeURIComponent(new Date().toISOString()) + '&limit=1'),
      api.get('/me/lab-results?limit=1'),
      api.get('/me/medications?isActive=true&limit=1'),
    ])
      .then(([a, l, m]) => current && setTotals({ appointments: a.pagination.total, labs: l.pagination.total, meds: m.pagination.total }))
      .catch(() => current && setTotals({ appointments: 0, labs: 0, meds: 0 }))
    return () => { current = false }
  }, [])

  // count-up animation towards the real totals
  useEffect(() => {
    if (!totals) return
    const duration = 1200
    const targets = [
      { setter: setAppointmentsCount, target: totals.appointments },
      { setter: setLabResultsCount, target: totals.labs },
      { setter: setMedicationsCount, target: totals.meds },
    ]
    const startTime = Date.now()
    const interval = setInterval(() => {
      const progress = Math.min((Date.now() - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      targets.forEach(({ setter, target }) => setter(progress === 1 ? target : Math.floor(eased * target)))
      if (progress === 1) clearInterval(interval)
    }, 30)
    return () => clearInterval(interval)
  }, [totals])

  return (
    <div className="dashboard-page" dir={dir} data-bs-theme={theme}>

      {/* Welcome */}

      <section className="dashboard-welcome glass-card">

        <div>
          <span className="welcome-small">
            {isArabic ? 'مرحباً بك في شفا' : 'WELCOME TO SHIFA'}
          </span>

          <h2>
            {isArabic ? 'صحتك تهمنا' : 'Your Health Matters'}
          </h2>

          <p>
            {isArabic
              ? 'تابع معلوماتك الطبية ومواعيدك من مكان واحد'
              : 'Manage your medical information and appointments in one place'}
          </p>
        </div>

        <div className="welcome-icon">
          <i className="bi bi-heart-pulse" aria-hidden="true" />
        </div>

      </section>

      {/* Statistics */}

      <section className="dashboard-stats">

        <Link to="/patient/appointments" className="stat-card glass-card">

          <div className="stat-icon">
            <i className="bi bi-calendar3" aria-hidden="true" />
          </div>

          <h3>
            {isArabic ? 'المواعيد القادمة' : 'Upcoming Appointments'}
          </h3>

          <p className="stat-number">
            {String(appointmentsCount).padStart(2, '0')}
          </p>

          <span>
            {isArabic ? 'مواعيد مؤكدة' : 'Confirmed appointments'}
          </span>

        </Link>

        <Link to="/patient/lab-results" className="stat-card glass-card">

          <div className="stat-icon">
            <i className="bi bi-eyedropper" aria-hidden="true" />
          </div>

          <h3>
            {isArabic ? 'نتائج التحاليل' : 'Lab Results'}
          </h3>

          <p className="stat-number">
            {String(labResultsCount).padStart(2, '0')}
          </p>

          <span>
            {isArabic ? 'إجمالي التحاليل' : 'Total lab results'}
          </span>

        </Link>

        <Link to="/patient/medications" className="stat-card glass-card">

          <div className="stat-icon">
            <i className="bi bi-capsule-pill" aria-hidden="true" />
          </div>

          <h3>
            {isArabic ? 'الأدوية الحالية' : 'Current Medications'}
          </h3>

          <p className="stat-number">
            {String(medicationsCount).padStart(2, '0')}
          </p>

          <span>
            {isArabic ? 'أدوية نشطة' : 'Active medications'}
          </span>

        </Link>

      </section>

      {/* Quick Overview */}

      <section className="dashboard-activity">

        <h2>
          {isArabic ? 'نظرة سريعة' : 'Quick Overview'}
        </h2>

        <Link to="/patient/appointments" className="activity-card glass-card">

          <div className="activity-icon">
            <i className="bi bi-calendar3" aria-hidden="true" />
          </div>

          <div className="activity-info">
            <h3>
              {isArabic ? 'المواعيد الطبية' : 'Medical Appointments'}
            </h3>

            <p>
              {isArabic
                ? 'تابع مواعيد زياراتك القادمة للأطباء'
                : 'Keep track of your upcoming doctor visits'}
            </p>
          </div>

          <i className="bi bi-box-arrow-up-right activity-arrow" aria-hidden="true" />

        </Link>

        <Link to="/patient/history" className="activity-card glass-card">

          <div className="activity-icon">
            <i className="bi bi-file-earmark-medical" aria-hidden="true" />
          </div>

          <div className="activity-info">
            <h3>
              {isArabic ? 'التقارير الطبية' : 'Medical Reports'}
            </h3>

            <p>
              {isArabic
                ? 'اطلع على نتائج تحاليلك وتقاريرك الطبية'
                : 'View your lab results and medical reports'}
            </p>
          </div>

          <i className="bi bi-box-arrow-up-right activity-arrow" aria-hidden="true" />

        </Link>

      </section>

    </div>
  )
}

export default Dashboard
