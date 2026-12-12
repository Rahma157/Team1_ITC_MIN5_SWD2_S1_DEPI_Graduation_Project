import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import FhirViewer from "../../components/FhirViewer.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";

// Doctor FHIR page: pick one of MY patients, see that patient's FHIR resources.
function Fhir() {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [patientId, setPatientId] = useState("");

  const { data, loading, error, reload } = useApi(() => api.get("/doctor/patients?limit=100"), []);
  const patients = data?.data.patients ?? [];
  const selected = patientId || patients[0]?.id || "";

  return (
    <div>
      <PageHeader
        title={isArabic ? "سجلات FHIR" : "FHIR Records"}
        subtitle={isArabic ? "بيانات مرضاك بمعيار FHIR R4 (قراءة فقط)" : "Your patients' data in FHIR R4 (read-only)"}
      />
      <DataState loading={loading} error={error} onRetry={reload}>
        {patients.length === 0 ? (
          <div className="card-box p-4 text-center text-secondary">{isArabic ? "لا يوجد مرضى مرتبطون بحسابك" : "No patients are linked to your account"}</div>
        ) : (
          <>
            <div className="card-box p-3 mb-3">
              <label className="form-label mb-1">{isArabic ? "اختر المريض" : "Select patient"}</label>
              <select className="form-select" value={selected} onChange={(e) => setPatientId(e.target.value)}>
                {patients.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.email})</option>)}
              </select>
            </div>
            <FhirViewer key={selected} patientId={selected} />
          </>
        )}
      </DataState>
    </div>
  );
}

export default Fhir;
