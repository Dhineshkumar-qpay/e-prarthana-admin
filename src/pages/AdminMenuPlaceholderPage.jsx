export function AdminMenuPlaceholderPage({ title }) {
  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div>
          <div className="filter-summary-title">{title}</div>
          <div className="filter-summary-sub">Admin Menu</div>
        </div>
      </div>
      <section className="panel-card" aria-label={title}>
        <div className="panel-card-body">
          <div className="empty-state">
            <p className="empty-state-title">{title}</p>
            <p>This Admin Menu section is ready for module setup.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
