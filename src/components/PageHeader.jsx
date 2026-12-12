function PageHeader({ title, subtitle, action }) {
  return (
    <div className="d-flex justify-content-between align-items-start mb-4">
      <div>
        <h2 className="mb-1">{title}</h2>
        {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export default PageHeader;
