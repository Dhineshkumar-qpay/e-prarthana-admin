import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function DailyPoojasPage({
  dailyPoojas,
  globalSearch,
  defaultPageSize = 10,
  onAddDailyPooja,
  onViewDailyPooja,
  onEditDailyPooja,
  onDeleteDailyPooja,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const matchesTemple = (item.temple || []).some(
      (t) =>
        (t.temple || '').toLowerCase().includes(q) ||
        (t.price || '').toString().toLowerCase().includes(q)
    );
    return (item.date || '').toLowerCase().includes(q) || matchesTemple;
  };

  const filteredItems = dailyPoojas.filter(
    (item) =>
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedItems = filteredItems.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredItems.length} Daily Pooja Schedules
            </div>
            <div className="filter-summary-sub">
              Poojas &bull; Daily Pooja Temple List
            </div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddDailyPooja}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Daily Pooja</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Daily Pooja List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search date, temple, price..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Daily Pooja Records Found</p>
              <p>Try clearing your search or click Add Daily Pooja.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Date</th>
                  <th>Temples</th>
                  <th>Temple Count</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item, idx) => {
                  const templeList = item.temple || [];
                  const templeNames = templeList
                    .map((t) => (t.price ? `${t.temple} (₹${t.price})` : t.temple))
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <tr key={item.id}>
                      <td className="table-sno-col">{startIndex + idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-circle-btn is-view"
                            onClick={() => onViewDailyPooja(item)}
                            title="View daily pooja details"
                            aria-label={`View daily pooja ${item.date}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditDailyPooja(item)}
                            title="Edit daily pooja"
                            aria-label={`Edit daily pooja ${item.date}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete daily pooja list for "${item.date}"?`
                                )
                              ) {
                                onDeleteDailyPooja(item.id, item.date);
                              }
                            }}
                            title="Delete daily pooja"
                            aria-label={`Delete daily pooja ${item.date}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        <span className="status-pill-outline is-amber">{item.date}</span>
                      </td>
                      <td>{templeNames || '—'}</td>
                      <td>
                        <span className="event-count-badge">
                          {templeList.length} {templeList.length === 1 ? 'Temple' : 'Temples'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <div className="table-pagination-bar">
        <span className="pagination-summary">
          Showing {pagedItems.length} from {filteredItems.length} data
        </span>

        <div className="pagination-controls">
          <button
            type="button"
            className="pagination-nav-btn"
            disabled={safePage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            &laquo; Previous
          </button>

          <div className="pagination-pages-pill">
            {Array.from({ length: totalPages }, (_, index) => {
              const pageNum = index + 1;
              return (
                <button
                  key={pageNum}
                  type="button"
                  className={`pagination-page-num ${pageNum === safePage ? 'is-current' : ''}`}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="pagination-nav-btn"
            disabled={safePage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            Next &raquo;
          </button>
        </div>
      </div>
    </div>
  );
}
