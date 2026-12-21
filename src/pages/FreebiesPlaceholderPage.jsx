export function FreebiesPlaceholderPage({ title }) {
  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div>
          <div className="filter-summary-title">{title}</div>
          <div className="filter-summary-sub">Freebies</div>
        </div>
      </div>
      <section className="panel-card" aria-label={title}>
        <div className="panel-card-body">
          <div className="empty-state">
            <p className="empty-state-title">{title}</p>
            <p>This section is available for future content setup.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
