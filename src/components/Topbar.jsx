import { MenuIcon, SearchIcon } from './Icons';

export function Topbar({
  title,
  searchQuery,
  onSearchChange,
  onToggleSidebar,
}) {
  return (
    <header className="admin-topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="topbar-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <MenuIcon className="sidebar-nav-icon" />
        </button>
        <h1 className="topbar-title">{title}</h1>
      </div>

      <div className="topbar-search-wrap">
        <input
          type="text"
          className="topbar-search-input"
          placeholder="Search something here..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Global search"
        />
        <SearchIcon className="topbar-search-icon" />
      </div>

      <div className="topbar-right">
        <div className="topbar-profile">
          <span className="topbar-avatar">EP</span>
          <div className="topbar-user-meta">
            <span className="topbar-user-name">EPrarthana</span>
            <span className="topbar-user-role">Super Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}
