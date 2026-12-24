import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function RaasiPage({
  raasiList,
  globalSearch,
  defaultPageSize = 10,
  onAddRaasi,
  onViewRaasi,
  onEditRaasi,
  onDeleteRaasi,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const matchesStar = (item.stars || []).some((star) =>
      (star.starname || '').toLowerCase().includes(q)
    );
    return (item.raasiname || '').toLowerCase().includes(q) || matchesStar;
  };

  const filteredRaasi = raasiList.filter(
    (item) =>
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
  );

  const totalPages = Math.max(1, Math.ceil(filteredRaasi.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedRaasi = filteredRaasi.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredRaasi.length} Raasi Records
            </div>
            <div className="filter-summary-sub">Zodiac Signs &amp; Nakshatra Mapping</div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddRaasi}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Raasi</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Raasi List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search raasi name, star name..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedRaasi.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Raasi Records Found</p>
              <p>Try clearing your search or click Add Raasi.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Raasi Name</th>
                  <th>Stars</th>
                  <th>Star Count</th>
                </tr>
              </thead>
              <tbody>
                {pagedRaasi.map((raasi, idx) => {
                  const stars = raasi.stars || [];
                  const starNames = stars.map((s) => s.starname).filter(Boolean).join(', ');
                  return (
                    <tr key={raasi.id}>
                      <td className="table-sno-col">{startIndex + idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-circle-btn is-view"
                            onClick={() => onViewRaasi(raasi)}
                            title="View raasi details"
                            aria-label={`View ${raasi.raasiname}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditRaasi(raasi)}
                            title="Edit raasi"
                            aria-label={`Edit ${raasi.raasiname}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete raasi "${raasi.raasiname}"?`
                                )
                              ) {
                                onDeleteRaasi(raasi.id, raasi.raasiname);
                              }
                            }}
                            title="Delete raasi"
                            aria-label={`Delete ${raasi.raasiname}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="table-primary-cell">{raasi.raasiname}</div>
                      </td>
                      <td>
                        <div className="table-cell-clamp">{starNames || '—'}</div>
                      </td>
                      <td>
                        <span className="event-count-badge">
                          {stars.length} {stars.length === 1 ? 'Star' : 'Stars'}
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
          Showing {pagedRaasi.length} from {filteredRaasi.length} data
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
