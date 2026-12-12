import { useState } from "react";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useTheme } from "../../context/ThemeContext.jsx";
import DataState from "../../components/DataState.jsx";
import FhirViewer from "../../components/FhirViewer.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import "../../styles/patient/Fhir.css";

// Patient FHIR page: basic health measurements (editable) + the FHIR R4 view of MY record.
function FHIRRecord() {
  const { lang, dir } = useLanguage();
  const { theme } = useTheme();
  const isArabic = lang === "ar";
  const { run, busy, error, setError } = useAction();

  const { data, loading, error: loadError, reload } = useApi(() => api.get("/me/profile"), []);
  const patient = data?.data.patient;

  const [editing, setEditing] = useState(null); // 'height' | 'weight'
  const [temp, setTemp] = useState("");

  async function save() {
    const n = Number(temp);
    if (!Number.isFinite(n) || n <= 0) return;
    const ok = await run(() => api.patch("/me/profile", { [editing]: n }));
    if (ok) { setEditing(null); reload(); }
  }

  const measurements = [
    { id: "height", icon: "bi-rulers", title: isArabic ? "الطول" : "Height", unit: isArabic ? "سم" : "cm" },
    { id: "weight", icon: "bi-speedometer", title: isArabic ? "الوزن" : "Weight", unit: isArabic ? "كجم" : "kg" },
  ];

  return (
    <div className="fhir-page" dir={dir} data-bs-theme={theme}>
      <div className="mb-4">
        <h2>{isArabic ? "سجلي الصحي (FHIR)" : "My Health Record (FHIR)"}</h2>
        <p className="text-secondary mb-0">
          {isArabic ? "بياناتك الطبية بمعيار FHIR العالمي، بشكل مقروء أو JSON." : "Your medical data in the international FHIR standard, as a readable view or raw JSON."}
        </p>
      </div>

      <DataState loading={loading} error={loadError} onRetry={reload}>
        {patient && (
          <>
            <div className="row g-3 mb-4">
              <div className="col-12 col-md-4">
                <div className="card-box p-3 h-100"><span className="text-secondary"><i className="bi bi-droplet me-2" />{isArabic ? "فصيلة الدم" : "Blood Type"}</span><h4 className="mt-2 mb-0">{patient.bloodType || "—"}</h4></div>
              </div>
              {measurements.map((m) => (
                <div className="col-12 col-md-4" key={m.id}>
                  <div className="card-box p-3 h-100">
                    <span className="text-secondary"><i className={`bi ${m.icon} me-2`} />{m.title}</span>
                    {editing === m.id ? (
                      <div className="input-group mt-2">
                        <input type="number" className="form-control" value={temp} onChange={(e) => setTemp(e.target.value)} autoFocus />
                        <button className="btn btn-primary" onClick={save} disabled={busy}><i className="bi bi-check-lg" /></button>
                        <button className="btn btn-outline-secondary" onClick={() => { setEditing(null); setError(""); }}><i className="bi bi-x-lg" /></button>
                      </div>
                    ) : (
                      <div className="d-flex justify-content-between align-items-center mt-2">
                        <h4 className="mb-0">{patient[m.id] ? `${patient[m.id]} ${m.unit}` : "—"}</h4>
                        <button className="btn btn-sm btn-outline-primary" onClick={() => { setEditing(m.id); setTemp(patient[m.id] || ""); }}><i className="bi bi-pencil" /></button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
            {error && <p className="text-danger" role="alert">{error}</p>}
            <FhirViewer patientId={patient.id} />
          </>
        )}
      </DataState>
    </div>
  );
}

export default FHIRRecord;
