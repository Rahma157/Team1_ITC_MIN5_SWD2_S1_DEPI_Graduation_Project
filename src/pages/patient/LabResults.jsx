
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useState } from 'react'
import DataState from "../../components/DataState.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { formatDate, formatValue } from "../../utils/format.js";

import "../../styles/patient/LabResults.css";

const STATUS_TEXT = {
  normal: { en: 'Normal', ar: 'طبيعي' },
  high: { en: 'High', ar: 'مرتفع' },
  low: { en: 'Low', ar: 'منخفض' },
}

function LabResults() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";

  const [searchTerm, setSearchTerm] = useState('')

  // the backend computes `status` (normal | high | low); the page only colours by it
  const { data, loading, error, reload } = useApi(() => api.get('/me/lab-results?limit=100&sort=-date'), [])

  const labTests = (data?.data.labResults ?? []).map((lab) => {
    const value = formatValue(lab.value, lab.unit) + ` (${lab.referenceMin} - ${lab.referenceMax})`
    return {
      id: lab.id,
      name: lab.testName,
      arabicName: lab.testName,
      date: formatDate(lab.date, lang),
      result: STATUS_TEXT[lab.status].en,
      arabicResult: STATUS_TEXT[lab.status].ar,
      value,
      arabicValue: value,
      status: lab.status,
    }
  })

  const filteredTests = labTests.filter((test) => test.name.toLowerCase().includes(searchTerm.toLowerCase()))
  const normalCount = labTests.filter((test) => test.status === 'normal').length
  const abnormalCount = labTests.length - normalCount

  return (
    <div className="lab-results-page" dir={dir} data-bs-theme={theme}>

      <section className="lab-results-heading">
        <div>
          <h1>
            {isArabic ? 'نتائج التحاليل' : 'Lab Results'}
          </h1>

          <p>
            {isArabic
              ? 'تابع نتائج فحوصاتك وتقاريرك الطبية'
              : 'Track your laboratory tests and medical reports'}
          </p>
        </div>

        <div className="lab-heading-icon">
          <i className="bi bi-eyedropper" aria-hidden="true" />
        </div>
      </section>

      <section className="lab-summary">

        <div className="lab-summary-card glass-card">
          <div className="lab-card-content">
            <div className="lab-summary-icon">
              <i className="bi bi-file-earmark-medical" aria-hidden="true" />
            </div>

            <div>
              <h3>{labTests.length}</h3>
              <p>
                {isArabic ? 'إجمالي التحاليل' : 'Total Tests'}
              </p>
            </div>
          </div>
        </div>

        <div className="lab-summary-card glass-card">
          <div className="lab-card-content">
            <div className="lab-summary-icon normal-icon">
              <i className="bi bi-check-circle-fill" aria-hidden="true" />
            </div>

            <div>
              <h3>{normalCount}</h3>
              <p>
                {isArabic ? 'نتائج طبيعية' : 'Normal Results'}
              </p>
            </div>
          </div>
        </div>

        <div className="lab-summary-card glass-card">
          <div className="lab-card-content">
            <div className="lab-summary-icon abnormal-icon">
              <i className="bi bi-exclamation-triangle" aria-hidden="true" />
            </div>

            <div>
              <h3>{abnormalCount}</h3>
              <p>
                {isArabic ? 'نتائج تحتاج للمراجعة' : 'Needs Review'}
              </p>
            </div>
          </div>
        </div>

      </section>

      <section className="lab-search-section">
        <div className="lab-search-box">
          <i className="bi bi-search" aria-hidden="true" />

          <input
            type="text"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder={
              isArabic
                ? 'ابحث عن تحليل...'
                : 'Search for a test...'
            }
          />
        </div>
      </section>

      <section className="lab-tests-section">

        <h2>
          {isArabic ? 'سجل التحاليل' : 'Laboratory History'}
        </h2>

        <DataState loading={loading} error={error} onRetry={reload}>
        <div className="lab-tests-list">

          {filteredTests.length > 0 ? (
            filteredTests.map((test) => (

              <div className="lab-test-card glass-card" key={test.id}>
                <div className="lab-card-content">

                  <div className="lab-test-icon">
                    <i className="bi bi-eyedropper" aria-hidden="true" />
                  </div>

                  <div className="lab-test-details">
                    <h3>
                      {isArabic ? test.arabicName : test.name}
                    </h3>

                    <p className="lab-test-date">
                      <i className="bi bi-calendar3" aria-hidden="true" />
                      {test.date}
                    </p>

                    <p className="lab-test-value">
                      {isArabic ? test.arabicValue : test.value}
                    </p>
                  </div>

                  <span className={`lab-status ${test.status}`}>
                    {isArabic ? test.arabicResult : test.result}
                  </span>

                  <i className="bi bi-box-arrow-up-right lab-test-arrow" aria-hidden="true" />

                </div>
              </div>

            ))
          ) : (

            <div className="lab-empty-state glass-card">
              <i className="bi bi-search" aria-hidden="true" />

              <p>
                {isArabic
                  ? 'لم يتم العثور على نتائج'
                  : 'No results found'}
              </p>
            </div>

          )}

        </div>
        </DataState>
      </section>

    </div>
  )
}

export default LabResults
