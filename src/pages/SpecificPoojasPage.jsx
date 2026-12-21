import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function SpecificPoojasPage({
  specificPoojas,
  globalSearch,
  defaultPageSize = 10,
  onAddSpecificPooja,
  onViewSpecificPooja,
  onEditSpecificPooja,
  onDeleteSpecificPooja,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.specificpoojaname || '').toLowerCase().includes(q) ||
      (item.templename || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      (item.location || '').toLowerCase().includes(q) ||
      (item.price || '').toString().toLowerCase().includes(q)
    );
  };

  const filteredSpecificPoojas = specificPoojas.filter(
    (item) =>
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
  );

  const totalPages = Math.max(1, Math.ceil(filteredSpecificPoojas.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedItems = filteredSpecificPoojas.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredSpecificPoojas.length} Specific Poojas
            </div>
            <div className="filter-summary-sub">
              Poojas &bull; Dedicated Temple Specific Poojas
            </div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddSpecificPooja}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Specific Pooja</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Specific Poojas List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search specific pooja, temple, location..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Specific Poojas Found</p>
              <p>Try clearing your search or click Add Specific Pooja.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Specific Pooja Name</th>
                  <th>Temple Name</th>
                  <th>Location</th>
                  <th>Price</th>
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
                          onClick={() => onViewSpecificPooja(item)}
                          title="View specific pooja details"
                          aria-label={`View ${item.specificpoojaname}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => onEditSpecificPooja(item)}
                          title="Edit specific pooja"
                          aria-label={`Edit ${item.specificpoojaname}`}
                        >
                          <EditIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn is-danger"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete specific pooja "${item.specificpoojaname}"?`
                              )
                            ) {
                              onDeleteSpecificPooja(item.id, item.specificpoojaname);
                            }
                          }}
                          title="Delete specific pooja"
                          aria-label={`Delete ${item.specificpoojaname}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="table-primary-cell">{item.specificpoojaname}</div>
                    </td>
                    <td>{item.templename}</td>
                    <td>{item.location}</td>
                    <td className="price-tag">&#8377;{item.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <div className="table-pagination-bar">
        <span className="pagination-summary">
          Showing {pagedItems.length} from {filteredSpecificPoojas.length} data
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
