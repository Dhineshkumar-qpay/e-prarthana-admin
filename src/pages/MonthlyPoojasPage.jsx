import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function MonthlyPoojasPage({
  monthlyPoojas,
  globalSearch,
  defaultPageSize = 10,
  onAddMonthlyPooja,
  onViewMonthlyPooja,
  onEditMonthlyPooja,
  onDeleteMonthlyPooja,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const matchesKovil = (item.kovil || []).some(
      (k) =>
        (k.templename || '').toLowerCase().includes(q) ||
        (k.deity || '').toLowerCase().includes(q) ||
        (k.price || '').toString().toLowerCase().includes(q) ||
        (k.poojadate || '').toLowerCase().includes(q)
    );
    return (
      (item.poojaname || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      matchesKovil
    );
  };

  const filteredItems = monthlyPoojas.filter(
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
              Showing {filteredItems.length} Monthly Poojas
            </div>
            <div className="filter-summary-sub">
              Poojas &bull; Monthly Pooja Kovil Schedule
            </div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddMonthlyPooja}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Monthly Pooja</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Monthly Poojas List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search pooja name, temple, deity, date..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Monthly Poojas Found</p>
              <p>Try clearing your search or click Add Monthly Pooja.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Pooja Name</th>
                  <th>Description</th>
                  <th>Kovils</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item, idx) => {
                  const kovilTotal = (item.kovil || []).length;
                  return (
                    <tr key={item.id}>
                      <td className="table-sno-col">{startIndex + idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-circle-btn is-view"
                            onClick={() => onViewMonthlyPooja(item)}
                            title="View monthly pooja details"
                            aria-label={`View ${item.poojaname}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditMonthlyPooja(item)}
                            title="Edit monthly pooja"
                            aria-label={`Edit ${item.poojaname}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete monthly pooja "${item.poojaname}"?`
                                )
                              ) {
                                onDeleteMonthlyPooja(item.id, item.poojaname);
                              }
                            }}
                            title="Delete monthly pooja"
                            aria-label={`Delete ${item.poojaname}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="table-primary-cell">{item.poojaname}</div>
                      </td>
                      <td>{item.description}</td>
                      <td>
                        <span className="event-count-badge">
                          {kovilTotal} {kovilTotal === 1 ? 'Kovil' : 'Kovils'}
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
