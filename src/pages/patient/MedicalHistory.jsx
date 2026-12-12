import { useState } from 'react'
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import DataState from "../../components/DataState.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { formatDate, formatDateTime, formatValue } from "../../utils/format.js";
import "../../styles/patient/MedicalHistory.css";

// Everything here is read from the patient's own record (profile + notes + appointments + medications + labs).
function MedicalHistory() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const [activeTab, setActiveTab] = useState('history')

  const { data, loading, error, reload } = useApi(async () => {
    const [profile, notes, appts, meds, labs] = await Promise.all([
      api.get('/me/profile'),
      api.get('/me/notes?limit=100'),
      api.get('/me/appointments?limit=100&sort=-date'),
      api.get('/me/medications?limit=100&sort=-startDate'),
      api.get('/me/lab-results?limit=100&sort=-date'),
    ])
    return {
      patient: profile.data.patient,
      notes: notes.data.notes,
      visits: appts.data.appointments.filter((a) => a.status !== 'scheduled' || new Date(a.date) < new Date()),
      meds: meds.data.medications,
      labs: labs.data.labResults.filter((l) => l.status !== 'normal'),
    }
  }, [])

  const none = isArabic ? 'لا يوجد' : 'None recorded'
  const statusText = { completed: isArabic ? 'مكتمل' : 'Completed', cancelled: isArabic ? 'ملغي' : 'Cancelled', scheduled: isArabic ? 'مجدول' : 'Scheduled' }
  const p = data?.patient

  const sections = p && [
    { id: 'chronic', icon: 'bi-heart-pulse', title: isArabic ? 'الأمراض المزمنة' : 'Chronic Conditions',
      items: (p.chronicConditions || []).map((c) => ({ title: c, description: '' })) },
    { id: 'allergies', icon: 'bi-exclamation-triangle', title: isArabic ? 'الحساسية' : 'Allergies',
      items: (p.allergies || []).map((a) => ({ title: a, description: isArabic ? 'يجب إبلاغ أي طبيب أو صيدلي' : 'Inform doctors and pharmacists' })) },
    { id: 'history', icon: 'bi-journal-medical', title: isArabic ? 'التاريخ المرضي' : 'Medical History',
      items: p.medicalHistory ? [{ title: p.medicalHistory, description: '' }] : [] },
    { id: 'meds', icon: 'bi-capsule', title: isArabic ? 'الأدوية الحالية' : 'Current Medications',
      items: data.meds.filter((m) => m.isActive).map((m) => ({ title: m.name, description: `${m.dose} - ${m.frequency}` })) },
  ]

  const lists = data && {
    notes: data.notes.map((n) => ({ title: n.text, description: `${n.doctorInfo?.name || ''} - ${formatDate(n.createdAt, lang)}`, tag: isArabic ? 'ملاحظة' : 'Note' })),
    visits: data.visits.map((a) => ({ title: `${a.doctorInfo?.name || ''}${a.reason ? ' - ' + a.reason : ''}`, description: formatDateTime(a.date, lang), tag: statusText[a.status] })),
    labs: data.labs.map((l) => ({ title: `${l.testName}: ${formatValue(l.value, l.unit)}`, description: `${l.referenceMin} - ${l.referenceMax} - ${formatDate(l.date, lang)}`, tag: l.status === 'high' ? (isArabic ? 'مرتفع' : 'High') : (isArabic ? 'منخفض' : 'Low') })),
  }

  const tabs = [
    { id: 'history', ar: 'التاريخ المرضي', en: 'Medical History', count: sections ? sections.reduce((n, s) => n + s.items.length, 0) : 0 },
    { id: 'notes', ar: 'ملاحظات الأطباء', en: 'Doctors Notes', count: lists?.notes.length ?? 0 },
    { id: 'visits', ar: 'الزيارات السابقة', en: 'Previous Visits', count: lists?.visits.length ?? 0 },
    { id: 'labs', ar: 'التحاليل غير الطبيعية', en: 'Abnormal Labs', count: lists?.labs.length ?? 0 },
  ]
  const selectedTab = tabs.find((tab) => tab.id === activeTab)
  const tabIcon = { notes: 'bi-file-earmark-medical', visits: 'bi-calendar-check', labs: 'bi-beaker' }

  return (
    <div className="medical-history-page" dir={dir} data-bs-theme={theme}>
      <div className="medical-history-heading">
        <div>
          <h1>{isArabic ? 'السجل الطبي' : 'Medical History'}</h1>
          <p>{isArabic ? 'تاريخك المرضي وملاحظات الأطباء وزياراتك السابقة.' : 'Your medical history, doctors notes and previous visits.'}</p>
        </div>
      </div>

      <DataState loading={loading} error={error} onRetry={reload}>
        <div className="medical-history-tabs">
          {tabs.map((tab) => (
            <button key={tab.id} className={`medical-history-tab ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
              <span>{isArabic ? tab.ar : tab.en}</span>
              <span className="medical-history-tab-count">{tab.count}</span>
            </button>
          ))}
        </div>

        {activeTab === 'history' ? (
          <div className="medical-history-grid">
            {sections?.map((section) => (
              <div className="medical-history-card" key={section.id}>
                <div className="medical-history-card-heading">
                  <h2>{section.title}</h2>
                  <div className="medical-history-card-icon"><i className={"bi " + section.icon} aria-hidden="true" /></div>
                </div>
                <div className="medical-history-items">
                  {section.items.length === 0 && <div className="medical-history-item"><p>{none}</p></div>}
                  {section.items.map((item, index) => (
                    <div className="medical-history-item" key={index}><h3>{item.title}</h3>{item.description && <p>{item.description}</p>}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="medical-history-list">
            <div className="medical-history-list-heading">
              <div className="medical-history-card-icon"><i className={"bi " + tabIcon[activeTab]} aria-hidden="true" /></div>
              <div>
                <h2>{isArabic ? selectedTab.ar : selectedTab.en}</h2>
                <p>{isArabic ? 'عرض المعلومات المسجلة في ملفك الطبي.' : 'Information recorded in your medical file.'}</p>
              </div>
            </div>
            {lists?.[activeTab].length === 0 && <div className="medical-history-list-item"><div><p>{none}</p></div></div>}
            {lists?.[activeTab].map((item, index) => (
              <div className="medical-history-list-item" key={index}>
                <div><h3>{item.title}</h3><p>{item.description}</p></div>
                <span>{item.tag}</span>
              </div>
            ))}
          </div>
        )}
      </DataState>
    </div>
  )
}

export default MedicalHistory
