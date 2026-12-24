import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function SolarLampsPage({
  solarLamps,
  globalSearch,
  defaultPageSize = 10,
  onAddSolarLamp,
  onViewSolarLamp,
  onEditSolarLamp,
  onDeleteSolarLamp,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.name || '').toLowerCase().includes(q) ||
      (item.price || '').toString().toLowerCase().includes(q) ||
      (item.specifications || '').toLowerCase().includes(q)
    );
  };

  const filteredItems = solarLamps.filter(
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
              Showing {filteredItems.length} Solar Lamps
            </div>
            <div className="filter-summary-sub">
              Shopping &bull; Devotional Solar Lamps Catalog
            </div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddSolarLamp}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Solar Lamp</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Solar Lamps List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search solar lamp name, price, specs..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Solar Lamps Found</p>
              <p>Try clearing your search or click Add Solar Lamp.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Specifications</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="table-sno-col">{startIndex + idx + 1}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-circle-btn is-view"
                          onClick={() => onViewSolarLamp(item)}
                          title="View solar lamp details"
                          aria-label={`View ${item.name}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => onEditSolarLamp(item)}
                          title="Edit solar lamp"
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
                                `Are you sure you want to delete solar lamp "${item.name}"?`
                              )
                            ) {
                              onDeleteSolarLamp(item.id, item.name);
                            }
                          }}
                          title="Delete solar lamp"
                          aria-label={`Delete ${item.name}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="gvt-temple-thumb"
                        />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <div className="table-primary-cell">{item.name}</div>
                    </td>
                    <td className="price-tag">&#8377;{item.price}</td>
                    <td>
                      <div className="table-cell-clamp">{item.specifications}</div>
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
