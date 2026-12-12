import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAction } from "../hooks/useApi.js";
import { api } from "../services/api.js";

// PATCH /auth/update-password. The server invalidates old tokens and returns a fresh one, so we keep the session alive with it.
function ChangePasswordForm() {
  const { user, login } = useAuth();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const empty = { currentPassword: "", newPassword: "", confirmPassword: "" };
  const [form, setForm] = useState(empty);
  const [localError, setLocalError] = useState("");
  const [done, setDone] = useState(false);
  const { run, busy, error, setError } = useAction();
  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setDone(false); };

  async function submit(e) {
    e.preventDefault();
    setLocalError(""); setError("");
    if (form.newPassword.length < 8) return setLocalError(ar ? "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل." : "New password must be at least 8 characters.");
    if (form.newPassword !== form.confirmPassword) return setLocalError(ar ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
    const res = await run(() => api.patch("/auth/update-password", { currentPassword: form.currentPassword, newPassword: form.newPassword }));
    if (res) { login(res.data.user, res.data.token); setForm(empty); setDone(true); }
  }

  return (
    <form className="card-box p-3 p-md-4" onSubmit={submit}>
      <h5 className="mb-3">{ar ? "تغيير كلمة المرور" : "Change password"}</h5>
      <div className="row g-3">
        <div className="col-md-4"><label className="form-label">{ar ? "كلمة المرور الحالية" : "Current password"}</label><input type="password" className="form-control" value={form.currentPassword} onChange={set("currentPassword")} autoComplete="current-password" required /></div>
        <div className="col-md-4"><label className="form-label">{ar ? "كلمة المرور الجديدة" : "New password"}</label><input type="password" className="form-control" value={form.newPassword} onChange={set("newPassword")} autoComplete="new-password" required /></div>
        <div className="col-md-4"><label className="form-label">{ar ? "تأكيد كلمة المرور" : "Confirm password"}</label><input type="password" className="form-control" value={form.confirmPassword} onChange={set("confirmPassword")} autoComplete="new-password" required /></div>
      </div>
      {(localError || error) && <p className="text-danger mt-3 mb-0" role="alert">{localError || error}</p>}
      {done && <p className="text-success mt-3 mb-0" role="status">{ar ? "تم تحديث كلمة المرور بنجاح." : "Password updated successfully."}</p>}
      <button className="btn btn-primary mt-3" disabled={busy || !user}>{ar ? "تحديث كلمة المرور" : "Update password"}</button>
    </form>
  );
}

export default ChangePasswordForm;
