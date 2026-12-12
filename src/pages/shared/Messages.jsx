import { useEffect, useRef, useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import DataState from "../../components/DataState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useApi, useAction } from "../../hooks/useApi.js";
import { api } from "../../services/api.js";
import { formatDate, formatTime } from "../../utils/format.js";

const POLL_MS = 15000; // new messages show up without a refresh

// Real patient <-> doctor messaging. Patient: with his own doctors. Doctor: with his own patients.
function Messages() {
  const { user } = useAuth();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const isDoctor = user?.role === "doctor";

  const [selected, setSelected] = useState(null); // the other person's id
  const [text, setText] = useState("");
  const { run, busy, error, setError } = useAction();
  const bottom = useRef(null);

  const convs = useApi(() => api.get(isDoctor ? "/doctor/conversations" : "/me/conversations"), []);
  const list = convs.data?.data.conversations ?? [];
  const nameOf = (c) => (isDoctor ? c.patient.name : c.doctor.name);
  const idOf = (c) => (isDoctor ? c.patient.id : c.doctor.id);
  const current = list.find((c) => idOf(c) === (selected || idOf(list[0] || {}))) || null;
  const currentId = current ? idOf(current) : null;

  const threadPath = isDoctor ? `/patients/${currentId}/messages?limit=100` : `/me/messages?doctor=${currentId}&limit=100`;
  const thread = useApi(() => (currentId ? api.get(threadPath).then((res) => ({ id: currentId, res })) : Promise.resolve(null)), [currentId]);
  const fresh = thread.data?.id === currentId; // never show the previous person's messages while the new thread loads
  const messages = fresh ? thread.data.res.data.messages : [];

  // poll both the thread and the list (unread badges)
  const { reload: reloadThread } = thread;
  const { reload: reloadConvs } = convs;
  useEffect(() => {
    const t = setInterval(() => { reloadThread(); reloadConvs(); }, POLL_MS);
    return () => clearInterval(t);
  }, [reloadThread, reloadConvs]);
  useEffect(() => { bottom.current?.scrollIntoView({ block: "end" }); }, [messages.length, currentId]);
  // opening a thread marks it as read on the server -> refresh the badges
  useEffect(() => { if (thread.data) reloadConvs(); }, [thread.data, reloadConvs]);

  async function send(e) {
    e.preventDefault();
    if (!text.trim() || !currentId) return;
    const ok = await run(() => (isDoctor ? api.post(`/patients/${currentId}/messages`, { text }) : api.post("/me/messages", { doctor: currentId, text })));
    if (ok) { setText(""); reloadThread(); reloadConvs(); }
  }

  const initials = (n = "") => n.replace(/^(dr\.?|د\.?)\s*/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");

  return (
    <div>
      <PageHeader title={ar ? "الرسائل" : "Messages"} subtitle={isDoctor ? (ar ? "تواصل مع مرضاك" : "Talk to your patients") : (ar ? "تواصل مع أطبائك" : "Talk to your doctors")} />
      <DataState loading={convs.loading && !convs.data} error={convs.error} onRetry={convs.reload}>
        {list.length === 0 ? (
          <div className="card-box p-4 text-center text-secondary">
            {isDoctor ? (ar ? "لا يوجد مرضى مرتبطون بحسابك" : "No patients are linked to your account") : (ar ? "لا يوجد طبيب مرتبط بحسابك. تواصل مع إدارة المنصة." : "No doctor is linked to your account yet. Please contact the administration.")}
          </div>
        ) : (
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <div className="card-box p-2" style={{ maxHeight: 560, overflowY: "auto" }}>
                {list.map((c) => (
                  <button key={idOf(c)} type="button" onClick={() => { setSelected(idOf(c)); setError(""); }}
                    className={`w-100 text-start d-flex gap-2 align-items-center p-2 rounded border-0 ${idOf(c) === currentId ? "bg-primary-subtle" : "bg-transparent"}`}>
                    <span className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: 42, height: 42, background: "var(--primary-soft)", color: "var(--primary)", fontWeight: 600 }}>{initials(nameOf(c))}</span>
                    <span className="flex-grow-1 overflow-hidden">
                      <strong className="d-block text-truncate">{nameOf(c)}</strong>
                      <small className="text-secondary d-block text-truncate" dir="auto">{c.lastMessage ? c.lastMessage.text : (ar ? "ابدأ المحادثة" : "Start the conversation")}</small>
                    </span>
                    {c.unread > 0 && <span className="badge rounded-pill text-bg-primary">{c.unread}</span>}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-12 col-md-8">
              <div className="card-box d-flex flex-column" style={{ height: 560 }}>
                <div className="p-3 border-bottom"><strong>{current && nameOf(current)}</strong>{!isDoctor && current?.doctor.specialty && <small className="text-secondary ms-2">{current.doctor.specialty}</small>}</div>
                <div className="flex-grow-1 p-3" style={{ overflowY: "auto", background: "var(--page-bg)" }}>
                  <DataState loading={thread.loading && !fresh} error={thread.error} onRetry={thread.reload}>
                    {messages.length === 0 && <p className="text-center text-secondary mt-4">{ar ? "لا توجد رسائل بعد" : "No messages yet"}</p>}
                    {messages.map((m, i) => {
                      const mine = m.sender === (isDoctor ? "doctor" : "patient");
                      const day = formatDate(m.createdAt, lang);
                      const showDay = i === 0 || formatDate(messages[i - 1].createdAt, lang) !== day;
                      return (
                        <div key={m.id}>
                          {showDay && <div className="text-center my-2"><small className="text-secondary">{day}</small></div>}
                          <div className={`d-flex mb-2 ${mine ? "justify-content-end" : "justify-content-start"}`}>
                            <div className="px-3 py-2 rounded-3" style={{ maxWidth: "80%", background: mine ? "var(--primary)" : "var(--card-bg)", color: mine ? "#fff" : "var(--title)", border: mine ? "none" : "1px solid var(--line)" }}>
                              <div dir="auto" style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
                              <small style={{ opacity: 0.7 }}>{formatTime(m.createdAt, lang)}</small>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottom} />
                  </DataState>
                </div>
                <form className="p-3 border-top" onSubmit={send}>
                  {error && <p className="text-danger small mb-2" role="alert">{error}</p>}
                  <div className="input-group">
                    <input className="form-control" dir="auto" maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} placeholder={ar ? "اكتب رسالتك..." : "Type your message..."} />
                    <button className="btn btn-primary" disabled={busy || !text.trim()}><i className="bi bi-send me-1" />{ar ? "إرسال" : "Send"}</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </DataState>
    </div>
  );
}

export default Messages;
