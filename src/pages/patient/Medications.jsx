import { useState } from 'react'
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import DataState from "../../components/DataState.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { formatDate } from "../../utils/format.js";
import "../../styles/patient/Medications.css";

// The patient only READS his medications - the doctor prescribes, edits and stops them.
function Medications() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const [filter, setFilter] = useState('all')

  const { data, loading, error, reload } = useApi(() => api.get('/me/medications?limit=100&sort=-startDate'), [])

  const medications = data?.data.medications ?? []
  const activeCount = medications.filter((med) => med.isActive).length
  const stoppedCount = medications.length - activeCount
  const visible = medications.filter((med) => (filter === 'all' ? true : filter === 'active' ? med.isActive : !med.isActive))

  return (
    <div className="medications-page" dir={dir} data-bs-theme={theme}>
      <div className="medications-header">
        <div>
          <h2>
            <i className="bi bi-capsule" aria-hidden="true" />
            {isArabic ? ' الأدوية الخاصة بي' : ' My Medications'}
          </h2>
          <p>{isArabic ? 'الأدوية التي وصفها لك أطباؤك وجرعاتها' : 'Medications prescribed by your doctors, with doses and frequency'}</p>
        </div>
      </div>

      <DataState loading={loading} error={error} onRetry={reload}>
        <div className="medications-summary">
          <div className="med-summary-card" role="button" tabIndex={0} onClick={() => setFilter('all')}>
            <i className="bi bi-capsule-pill" aria-hidden="true" />
            <div><h3>{medications.length}</h3><p>{isArabic ? 'إجمالي الأدوية' : 'Total Medications'}</p></div>
          </div>
          <div className="med-summary-card active-summary" role="button" tabIndex={0} onClick={() => setFilter('active')}>
            <i className="bi bi-check-circle-fill" aria-hidden="true" />
            <div><h3>{activeCount}</h3><p>{isArabic ? 'أدوية مستمرة' : 'Active Medications'}</p></div>
          </div>
          <div className="med-summary-card stopped-summary" role="button" tabIndex={0} onClick={() => setFilter('stopped')}>
            <i className="bi bi-pause-circle" aria-hidden="true" />
            <div><h3>{stoppedCount}</h3><p>{isArabic ? 'أدوية متوقفة' : 'Stopped Medications'}</p></div>
          </div>
        </div>

        <div className="medications-list">
          {visible.length === 0 ? (
            <div className="medications-empty">
              <i className="bi bi-capsule" aria-hidden="true" />
              <h3>{isArabic ? 'لا توجد أدوية حاليًا' : 'No medications yet'}</h3>
              <p>{isArabic ? 'ستظهر هنا الأدوية التي يصفها لك الطبيب' : 'Medications your doctor prescribes will appear here'}</p>
            </div>
          ) : (
            visible.map((med) => (
              <div className="medication-card" key={med.id}>
                <div className="medication-card-top">
                  <div className="medication-icon"><i className="bi bi-capsule" aria-hidden="true" /></div>
                  <div className="medication-title"><h3>{med.name}</h3><span>{med.dose}</span></div>
                </div>
                <div className="medication-details">
                  <div><i className="bi bi-arrow-repeat" aria-hidden="true" /><span>{isArabic ? 'التكرار: ' : 'Frequency: '}{med.frequency}</span></div>
                  <div><i className="bi bi-person-heart" aria-hidden="true" /><span>{isArabic ? 'الطبيب: ' : 'Prescribed by: '}{med.doctorInfo?.name || '-'}</span></div>
                  <div>
                    <i className="bi bi-calendar3" aria-hidden="true" />
                    <span>
                      {isArabic ? 'تاريخ البداية: ' : 'Start date: '}
                      {formatDate(med.startDate, lang) || '-'}
                      {med.endDate && ` → ${formatDate(med.endDate, lang)}`}
                    </span>
                  </div>
                  <div>
                    <i className={`bi ${med.isActive ? 'bi-check-circle-fill' : 'bi-pause-circle'}`} aria-hidden="true" />
                    <span>{med.isActive ? (isArabic ? 'مستمر' : 'Active') : (isArabic ? 'متوقف' : 'Stopped')}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </DataState>
    </div>
  )
}

export default Medications
