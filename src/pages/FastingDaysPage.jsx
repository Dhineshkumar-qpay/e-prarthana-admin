import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function FastingDaysPage({
  fastingDays,
  globalSearch,
  defaultPageSize = 10,
  onAddFastingDay,
  onViewFastingDay,
  onEditFastingDay,
  onDeleteFastingDay,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const getTempleDetails = (temple) => {
    if (typeof temple === 'string') return temple;
    return [
      temple.templename || temple.temple,
      temple.diety || temple.deity,
      temple.price ? `₹${temple.price}` : '',
    ]
      .filter(Boolean)
      .join(' — ');
  };

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.name || '').toLowerCase().includes(q) ||
      (item.fastingday || '').toLowerCase().includes(q) ||
      (item.fastingdate || '').toString().toLowerCase().includes(q) ||
      (item.fastingmonth || '').toLowerCase().includes(q) ||
      (Array.isArray(item.temples) ? item.temples : []).some((temple) =>
        getTempleDetails(temple).toLowerCase().includes(q)
      )
    );
  };

  const filteredItems = fastingDays.filter(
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
              Showing {filteredItems.length} Fasting Days
            </div>
            <div className="filter-summary-sub">Poojas &bull; Fasting Day Schedule</div>
          </div>
        </div>
        <div className="filter-bar-right">
          <button type="button" className="btn btn-primary" onClick={onAddFastingDay}>
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Fasting Day</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Fasting Days List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(value) => {
            setTableSearch(value);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search name, date, month, temple..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Fasting Days Found</p>
              <p>Try clearing your search or click Add Fasting Day.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Name</th>
                  <th>Fasting Day</th>
                  <th>Fasting Date</th>
                  <th>Temples</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item, index) => (
                  <tr key={item.id}>
                    <td className="table-sno-col">{startIndex + index + 1}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-circle-btn is-view"
                          onClick={() => onViewFastingDay(item)}
                          title="View fasting day"
                          aria-label={`View ${item.name}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => onEditFastingDay(item)}
                          title="Edit fasting day"
                          aria-label={`Edit ${item.name}`}
                        >
                          <EditIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn is-danger"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete fasting day "${item.name}"?`
                              )
                            ) {
                              onDeleteFastingDay(item.id, item.name);
                            }
                          }}
                          title="Delete fasting day"
                          aria-label={`Delete ${item.name}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="table-primary-cell">{item.name}</div>
                    </td>
                    <td>{item.fastingday}</td>
                    <td>{`${item.fastingdate} ${item.fastingmonth}`}</td>
                    <td>
                      <div className="table-cell-clamp">
                        {(Array.isArray(item.temples) ? item.temples : [])
                          .map(getTempleDetails)
                          .filter(Boolean)
                          .join('; ') || '—'}
                      </div>
                    </td>
                  </tr>
                ))}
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
            onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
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
            onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
          >
            Next &raquo;
          </button>
        </div>
      </div>
    </div>
  );
}
