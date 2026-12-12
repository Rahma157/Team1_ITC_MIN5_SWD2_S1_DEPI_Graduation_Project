const labels = {
  normal: "طبيعي",
  high: "مرتفع",
  low: "منخفض",
  pending: "بانتظار التأكيد",
  confirmed: "مؤكد",
};

function StatusBadge({ status }) {
  return (
    <span className={"status-badge badge-" + status}>
      {labels[status] || status}
    </span>
  );
}

export default StatusBadge;
