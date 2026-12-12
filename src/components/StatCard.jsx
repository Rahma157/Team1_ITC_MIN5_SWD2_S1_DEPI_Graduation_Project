function StatCard({ label, value, note, icon }) {
  return (
    <div className="card-box stat-card">
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <div className="text-secondary small">{label}</div>
          <div className="fs-3 fw-bold" style={{ color: "var(--title)" }}>{value}</div>
          {note && <div className="text-secondary small">{note}</div>}
        </div>
        <span className="stat-icon">
          <i className={"bi " + icon}></i>
        </span>
      </div>
    </div>
  );
}

export default StatCard;
