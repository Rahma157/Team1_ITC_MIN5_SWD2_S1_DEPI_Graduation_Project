import { useState } from "react";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useApi } from "../hooks/useApi.js";
import { api } from "../services/api.js";
import { formatDate } from "../utils/format.js";
import DataState from "./DataState.jsx";

const TABS = [
  { id: "Patient", icon: "bi-person", ar: "المريض", en: "Patient" },
  { id: "Observation", icon: "bi-beaker", ar: "التحاليل (Observation)", en: "Lab results (Observation)" },
  { id: "MedicationRequest", icon: "bi-capsule", ar: "الأدوية (MedicationRequest)", en: "Medications (MedicationRequest)" },
];
const INTERP_COLOR = { N: "success", H: "danger", L: "warning" };

// Reads the FHIR R4 JSON from the API and shows it as a readable table, with the raw JSON one click away.
function FhirViewer({ patientId }) {
  const { lang } = useLanguage();
  const isArabic = lang === "ar";
  const [tab, setTab] = useState("Patient");
  const [showJson, setShowJson] = useState(false);

  const path = tab === "Patient" ? `/fhir/Patient/${patientId}` : `/fhir/${tab}?patient=${patientId}`;
  const { data, loading, error, reload } = useApi(() => api.get(path), [path]);

  const entries = data?.resourceType === "Bundle" ? (data.entry || []).map((e) => e.resource) : [];

  return (
    <div className="card-box p-3 p-md-4">
      <div className="d-flex flex-wrap gap-2 mb-3">
        {TABS.map((item) => (
          <button key={item.id} type="button" className={`btn ${tab === item.id ? "btn-primary" : "btn-outline-primary"}`} onClick={() => setTab(item.id)}>
            <i className={`bi ${item.icon} me-2`} />
            {isArabic ? item.ar : item.en}
          </button>
        ))}
        <button type="button" className="btn btn-outline-secondary ms-auto" onClick={() => setShowJson(!showJson)}>
          <i className="bi bi-code-slash me-2" />
          {showJson ? (isArabic ? "عرض مقروء" : "Readable view") : (isArabic ? "عرض JSON" : "Raw JSON")}
        </button>
      </div>

      <DataState loading={loading} error={error} onRetry={reload}>
        {showJson ? (
          <pre dir="ltr" className="p-3 rounded border bg-body-tertiary mb-0" style={{ maxHeight: 460, overflow: "auto", textAlign: "left" }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        ) : tab === "Patient" && data ? (
          <dl className="row mb-0">
            <Row label={isArabic ? "رقم المريض" : "Resource ID"} value={data.id} ltr />
            <Row label={isArabic ? "الاسم" : "Name"} value={data.name?.[0]?.text} />
            <Row label={isArabic ? "النوع" : "Gender"} value={data.gender} />
            <Row label={isArabic ? "تاريخ الميلاد" : "Birth date"} value={data.birthDate && formatDate(data.birthDate, lang)} />
            {(data.telecom || []).map((t) => <Row key={t.system} label={t.system} value={t.value} ltr />)}
            <Row label={isArabic ? "فصيلة الدم" : "Blood type"} value={data.extension?.[0]?.valueString} />
            <Row label={isArabic ? "الأطباء" : "Practitioners"} value={(data.generalPractitioner || []).map((g) => g.display).join(", ")} />
          </dl>
        ) : tab === "Observation" ? (
          entries.length === 0 ? <Empty isArabic={isArabic} /> : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead><tr><th>{isArabic ? "التحليل" : "Test"}</th><th>{isArabic ? "القيمة" : "Value"}</th><th>{isArabic ? "المدى الطبيعي" : "Reference range"}</th><th>{isArabic ? "التفسير" : "Interpretation"}</th><th>{isArabic ? "التاريخ" : "Date"}</th></tr></thead>
                <tbody>
                  {entries.map((o) => {
                    const code = o.interpretation?.[0]?.coding?.[0]?.code;
                    const range = o.referenceRange?.[0];
                    return (
                      <tr key={o.id}>
                        <td>{o.code?.text}</td>
                        <td dir="ltr">{o.valueQuantity?.value} {o.valueQuantity?.unit}</td>
                        <td dir="ltr">{range?.low?.value} - {range?.high?.value}</td>
                        <td><span className={`badge text-bg-${INTERP_COLOR[code] || "secondary"}`}>{o.interpretation?.[0]?.text}</span></td>
                        <td>{formatDate(o.effectiveDateTime, lang)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : tab === "MedicationRequest" ? (
          entries.length === 0 ? <Empty isArabic={isArabic} /> : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead><tr><th>{isArabic ? "الدواء" : "Medication"}</th><th>{isArabic ? "الجرعة" : "Dosage"}</th><th>{isArabic ? "الحالة" : "Status"}</th><th>{isArabic ? "الطبيب" : "Requester"}</th><th>{isArabic ? "التاريخ" : "Authored on"}</th></tr></thead>
                <tbody>
                  {entries.map((m) => (
                    <tr key={m.id}>
                      <td>{m.medicationCodeableConcept?.text}</td>
                      <td dir="ltr">{m.dosageInstruction?.[0]?.text}</td>
                      <td><span className={`badge text-bg-${m.status === "active" ? "success" : "secondary"}`}>{m.status}</span></td>
                      <td>{m.requester?.display}</td>
                      <td>{formatDate(m.authoredOn, lang)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : null}
      </DataState>
    </div>
  );
}

const Row = ({ label, value, ltr }) =>
  value ? (
    <>
      <dt className="col-sm-4 text-secondary fw-normal text-capitalize">{label}</dt>
      <dd className="col-sm-8" dir={ltr ? "ltr" : undefined}>{value}</dd>
    </>
  ) : null;

const Empty = ({ isArabic }) => <p className="text-center text-secondary py-4 mb-0">{isArabic ? "لا توجد سجلات" : "No records"}</p>;

export default FhirViewer;
