import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function FestivalsPage({
  festivals,
  globalSearch,
  defaultPageSize = 10,
  onAddFestival,
  onViewFestival,
  onEditFestival,
  onDeleteFestival,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const getFestivalYear = (item) =>
    item?.year || (item?.festivaldate ? item.festivaldate.slice(0, 4) : '—');

  const matchesFestivalQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.festivalname || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      (item.festivaldate || '').toLowerCase().includes(q) ||
      getFestivalYear(item).toLowerCase().includes(q) ||
      (item.festivalday || '').toLowerCase().includes(q)
    );
  };

  const filteredFestivals = festivals.filter(
    (item) =>
      matchesFestivalQuery(item, globalSearch || '') &&
      matchesFestivalQuery(item, tableSearch)
  );

  const totalPages = Math.max(1, Math.ceil(filteredFestivals.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedFestivals = filteredFestivals.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredFestivals.length} Festivals
            </div>
            <div className="filter-summary-sub">Annual Temple Festivals &amp; Panchangam Dates</div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddFestival}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Festival</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Festivals List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search festivals, date, year, day..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedFestivals.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Festivals Found</p>
              <p>Try clearing your search or click Add Festival.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Festival Name</th>
                  <th>Festival Date</th>
                  <th>Year</th>
                  <th>Festival Day</th>
                </tr>
              </thead>
              <tbody>
                {pagedFestivals.map((fest, idx) => (
                  <tr key={fest.id}>
                    <td className="table-sno-col">{startIndex + idx + 1}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-circle-btn is-view"
                          onClick={() => onViewFestival(fest)}
                          title="View festival details"
                          aria-label={`View ${fest.festivalname}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => onEditFestival(fest)}
                          title="Edit festival"
                          aria-label={`Edit ${fest.festivalname}`}
                        >
                          <EditIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn is-danger"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete festival "${fest.festivalname}"?`
                              )
                            ) {
                              onDeleteFestival(fest.id, fest.festivalname);
                            }
                          }}
                          title="Delete festival"
                          aria-label={`Delete ${fest.festivalname}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="table-primary-cell">{fest.festivalname}</div>
                    </td>
                    <td>
                      <span className="status-pill-outline is-amber">{fest.festivaldate}</span>
                    </td>
                    <td>{getFestivalYear(fest)}</td>
                    <td>{fest.festivalday}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <div className="table-pagination-bar">
        <span className="pagination-summary">
          Showing {pagedFestivals.length} from {filteredFestivals.length} data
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
