import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function PoojaCategoriesPage({
  categories,
  isLoading = false,
  globalSearch,
  defaultPageSize = 10,
  onAddCategory,
  onViewCategory,
  onEditCategory,
  onDeleteCategory,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredCategories = categories.filter((item) => {
    const catName = (item.categoryname || item.name || '').toLowerCase();
    const qGlobal = (globalSearch || '').trim().toLowerCase();
    const qTable = tableSearch.trim().toLowerCase();
    if (qGlobal && !catName.includes(qGlobal)) return false;
    if (qTable && !catName.includes(qTable)) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedCategories = filteredCategories.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredCategories.length} Main Categories
            </div>
            <div className="filter-summary-sub">Pooja Main Category Directory</div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddCategory}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Main Category</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Main Categories List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search main categories..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {isLoading ? (
            <div className="empty-state">
              <p className="empty-state-title">Loading Main Categories...</p>
              <p>Fetching category records from the server.</p>
            </div>
          ) : pagedCategories.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Main Categories Found</p>
              <p>Try clearing your search or click Add Main Category.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Main Category Name</th>
                </tr>
              </thead>
              <tbody>
                {pagedCategories.map((cat, idx) => {
                  const label = cat.categoryname || cat.name;
                  return (
                    <tr key={cat.id}>
                      <td className="table-sno-col">{startIndex + idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-circle-btn is-view"
                            onClick={() => onViewCategory(cat)}
                            title="View main category"
                            aria-label={`View ${label}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditCategory(cat)}
                            title="Edit main category"
                            aria-label={`Edit ${label}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete main category "${label}"?`
                                )
                              ) {
                                onDeleteCategory(cat.id, label);
                              }
                            }}
                            title="Delete main category"
                            aria-label={`Delete ${label}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="table-primary-cell">{label}</div>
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
          Showing {pagedCategories.length} from {filteredCategories.length} data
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
