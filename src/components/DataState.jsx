import { useLanguage } from "../context/LanguageContext.jsx";

// Loading / error placeholder shared by every page that reads from the API.
function DataState({ loading, error, onRetry, children }) {
  const { t } = useLanguage();
  if (loading) return <p className="text-center text-secondary py-5 mb-0">{t("api.loading")}</p>;
  if (error) {
    return (
      <div className="text-center py-5" role="alert">
        <p className="text-danger mb-3">{t("api.loadError")}</p>
        {onRetry && (
          <button type="button" className="btn btn-outline-primary" onClick={onRetry}>
            <i className="bi bi-arrow-clockwise me-2" />
            {t("api.retry")}
          </button>
        )}
      </div>
    );
  }
  return children;
}
export default DataState;
