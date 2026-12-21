import {
  CategoryIcon,
  ClockIcon,
  MapPinIcon,
  TempleIcon,
} from '../components/Icons';

export function DashboardPage({ temples, categories, onNavigate }) {
  const activeCategories = categories.filter((c) => c.status === 'Active').length;
  const uniqueStates = new Set(temples.map((t) => t.state).filter(Boolean)).size;
  const avgPrice = temples.length
    ? Math.round(temples.reduce((sum, t) => sum + Number(t.price || 0), 0) / temples.length)
    : 0;

  const avgLeadDays = temples.length
    ? (
      temples.reduce((sum, t) => {
        const parsed = parseFloat(t.leadTime);
        return sum + (Number.isFinite(parsed) ? parsed : 3);
      }, 0) / temples.length
    ).toFixed(1)
    : '0';

  const activeSharePct = categories.length
    ? Math.round((activeCategories / categories.length) * 100)
    : 0;

  return (
    <div className="page-content">
      <section className="kpi-six-grid" aria-label="Dashboard Count Cards">
        <div className="kpi-mini-card" onClick={() => onNavigate('temples')}>
          <div>
            <div className="kpi-mini-label">Total Temples</div>
            <div className="kpi-mini-value">{temples.length}</div>
          </div>
          <div className="kpi-mini-bottom">
            <span className="kpi-mini-icon-box">
              <TempleIcon className="sidebar-nav-icon" />
            </span>
            <span className="kpi-mini-trend">
              <span className="kpi-mini-trend-accent">Active</span>
              Catalog
            </span>
          </div>
        </div>

        <div className="kpi-mini-card is-amber" onClick={() => onNavigate('pooja-categories')}>
          <div>
            <div className="kpi-mini-label">Pooja Categories</div>
            <div className="kpi-mini-value">{categories.length}</div>
          </div>
          <div className="kpi-mini-bottom">
            <span className="kpi-mini-icon-box is-amber">
              <CategoryIcon className="sidebar-nav-icon" />
            </span>
            <span className="kpi-mini-trend">
              <span className="kpi-mini-trend-accent">{activeCategories} Live</span>
              Offerings
            </span>
          </div>
        </div>

        <div className="kpi-mini-card is-secondary" onClick={() => onNavigate('temples')}>
          <div>
            <div className="kpi-mini-label">Avg. Pooja Price</div>
            <div className="kpi-mini-value">&#8377;{avgPrice}</div>
          </div>
          <div className="kpi-mini-bottom">
            <span className="kpi-mini-icon-box is-secondary">
              <TempleIcon className="sidebar-nav-icon" />
            </span>
            <span className="kpi-mini-trend">Mean Tariff</span>
          </div>
        </div>

        <div className="kpi-mini-card" onClick={() => onNavigate('temples')}>
          <div>
            <div className="kpi-mini-label">States Covered</div>
            <div className="kpi-mini-value">{uniqueStates}</div>
          </div>
          <div className="kpi-mini-bottom">
            <span className="kpi-mini-icon-box is-success">
              <MapPinIcon className="sidebar-nav-icon" />
            </span>
            <span className="kpi-mini-trend">Regions</span>
          </div>
        </div>

        <div className="kpi-mini-card is-amber" onClick={() => onNavigate('temples')}>
          <div>
            <div className="kpi-mini-label">Avg. Lead Time</div>
            <div className="kpi-mini-value">{avgLeadDays}d</div>
          </div>
          <div className="kpi-mini-bottom">
            <span className="kpi-mini-icon-box is-amber">
              <ClockIcon className="sidebar-nav-icon" />
            </span>
            <span className="kpi-mini-trend">Fulfillment</span>
          </div>
        </div>

        <div className="kpi-mini-card is-secondary" onClick={() => onNavigate('pooja-categories')}>
          <div>
            <div className="kpi-mini-label">Active Rate</div>
            <div className="kpi-mini-value">{activeSharePct}%</div>
          </div>
          <div className="kpi-mini-bottom">
            <span className="kpi-mini-icon-box">
              <CategoryIcon className="sidebar-nav-icon" />
            </span>
            <span className="kpi-mini-trend">Categories</span>
          </div>
        </div>
      </section>
    </div>
  );
}
