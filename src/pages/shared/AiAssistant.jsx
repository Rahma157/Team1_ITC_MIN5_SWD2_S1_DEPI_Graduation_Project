
import { useState } from "react";
import PageHeader from "../../components/PageHeader.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../services/api.js";

function AiAssistant() {
  const { t } = useLanguage();
  const initialMessages = [
    {
      id: 1,
      sender: "assistant",
      isGreeting: true,
      text: t("assistant.greeting"),
    },
  ];
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");

  const suggestions = [
    t("assistant.suggestionLifestyle"),
    t("assistant.suggestionSleep"),
    t("assistant.suggestionWater"),
    t("assistant.suggestionStress"),
  ];

  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // the server calls the AI (the key never reaches the browser); the last 12 turns are sent as context
  const send = async (raw) => {
    const text = raw.trim();
    if (!text || sending) return;
    setError("");
    const userMessage = { id: Date.now(), sender: "user", text };
    const next = [...messages, userMessage];
    setMessages(next);
    setInput("");
    setSending(true);
    try {
      const history = next
        .filter((m) => !m.isGreeting)
        .slice(-12)
        .map((m) => ({ role: m.sender === "user" ? "user" : "assistant", content: m.text }));
      const res = await api.post("/assistant/chat", { messages: history });
      setMessages((prev) => [...prev, { id: Date.now() + 1, sender: "assistant", text: res.data.reply }]);
    } catch (e) {
      setError(e.message || "Request failed");
    } finally {
      setSending(false);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    send(input);
  };

  const clearChat = () => {
    setMessages(initialMessages);
    setError("");
  };

  return (
    <div className="ai-assistant-page">
      <PageHeader
        title={t("menu.assistant")}
        subtitle={t("assistant.subtitle")}
      />



      <div
        className="alert d-flex align-items-start gap-3 mb-4"
        style={{
          background: "var(--primary-soft)",
          border: "1px solid var(--line)",
          color: "var(--primary-dark)",
        }}
      >
        <i className="bi bi-info-circle-fill fs-5"></i>
        <div>
          <strong dir="auto">{t("assistant.noticeTitle")}</strong>
          <p className="mb-0 small" dir="auto">
            {t("assistant.noticeBody")}
          </p>
        </div>
      </div>



      <div className="card-box p-3 mb-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
          <div className="d-flex align-items-center gap-3">
            <div
              className="rounded-circle d-flex align-items-center justify-content-center"
              style={{
                width: "50px",
                height: "50px",
                background: "var(--primary-soft)",
                color: "var(--primary)",
                fontSize: "23px",
              }}
            >
              <i className="bi bi-robot"></i>
            </div>

            <div>
              <h5 className="mb-1" dir="auto">
                {t("assistant.brandTitle")}
              </h5>
              <small className="text-secondary" dir="auto">
                {t("assistant.category")}
              </small>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={clearChat}
          >
            <i className="bi bi-trash me-2"></i>
            {t("assistant.clear")}
          </button>
        </div>
      </div>



      <div
        className="card-box d-flex flex-column overflow-hidden"
        style={{ minHeight: "480px" }}
      >
        <div
          className="flex-grow-1 p-3"
          style={{
            minHeight: "350px",
            maxHeight: "500px",
            overflowY: "auto",
            background: "var(--page-bg)",
          }}
        >
          {messages.map((message) => {
            const isUser = message.sender === "user";

            return (
              <div
                key={message.id}
                className={`d-flex mb-3 ${
                  isUser
                    ? "justify-content-end"
                    : "justify-content-start"
                }`}
              >
                <div
                  className="d-flex align-items-start gap-2"
                  style={{ maxWidth: "80%" }}
                >
                  {!isUser && (
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: "35px",
                        height: "35px",
                        background: "var(--primary-soft)",
                        color: "var(--primary)",
                      }}
                    >
                      <i className="bi bi-robot"></i>
                    </div>
                  )}

                  <div
                    className="p-3 rounded-3"
                    style={{
                      background: isUser ? "var(--primary)" : "var(--card-bg)",
                      color: isUser ? "#fff" : "var(--title)",
                      border: isUser ? "none" : "1px solid var(--line)",
                    }}
                  >
                    <p className="mb-0" dir="auto" style={{ whiteSpace: "pre-wrap" }}>
                      {message.isGreeting
                        ? t("assistant.greeting")
                        : message.text}
                    </p>
                  </div>

                  {isUser && (
                    <div
                      className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                      style={{
                        width: "35px",
                        height: "35px",
                        background: "var(--primary-soft)",
                        color: "var(--primary)",
                      }}
                    >
                      <i className="bi bi-person-fill"></i>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {sending && <p className="small text-secondary" dir="auto">{t("assistant.thinking")}</p>}
          {error && <p className="small text-danger" role="alert" dir="auto">{error}</p>}
        </div>



        {messages.length === 1 && (
          <div className="px-3 pt-3">
            <p className="small text-secondary mb-2" dir="auto">
              {t("assistant.suggestionsLabel")}
            </p>

            <div className="d-flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="btn btn-sm btn-light border"
                  dir="auto"
                  onClick={() => send(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}



        <form
          onSubmit={sendMessage}
          className="p-3 border-top"
        >
          <div className="input-group">
            <input
              type="text"
              className="form-control"
              placeholder={t("assistant.placeholder")}
              dir="auto"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />

            <button
              type="submit"
              className="btn btn-primary"
              disabled={!input.trim() || sending}
            >
              <i className="bi bi-send me-1"></i>
              {t("assistant.send")}
            </button>
          </div>

          <small className="text-secondary d-block mt-2" dir="auto">
            {t("assistant.unavailable")}
          </small>
        </form>
      </div>
    </div>
  );
}

export default AiAssistant;
