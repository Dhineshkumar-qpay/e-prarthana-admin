import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function PoojaPackagesPage({
  poojaPackages,
  globalSearch,
  defaultPageSize = 10,
  onAddPackage,
  onViewPackage,
  onEditPackage,
  onDeletePackage,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const matchesPackageQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const matchesTemple = (item.temples || []).some(
      (t) =>
        (t.templename || '').toLowerCase().includes(q) ||
        (t.swamypower || '').toLowerCase().includes(q) ||
        (t.diet || '').toLowerCase().includes(q) ||
        (t.location || '').toLowerCase().includes(q)
    );
    return (
      (item.packagename || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      (item.packagecost || '').toString().toLowerCase().includes(q) ||
      (item.specifications || '').toLowerCase().includes(q) ||
      matchesTemple
    );
  };

  const filteredPackages = poojaPackages.filter(
    (item) =>
      matchesPackageQuery(item, globalSearch || '') &&
      matchesPackageQuery(item, tableSearch)
  );

  const totalPages = Math.max(1, Math.ceil(filteredPackages.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedPackages = filteredPackages.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredPackages.length} Pooja Packages
            </div>
            <div className="filter-summary-sub">
              Poojas &bull; Multi-Temple Pooja Packages
            </div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddPackage}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Pooja Package</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Pooja Packages List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search package, specifications, temple..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedPackages.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Pooja Packages Found</p>
              <p>Try clearing your search or click Add Pooja Package.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Package Name</th>
                  <th>Package Cost</th>
                  <th>Specifications</th>
                  <th>Temples</th>
                </tr>
              </thead>
              <tbody>
                {pagedPackages.map((pkg, idx) => {
                  const templeTotal = (pkg.temples || []).length;
                  return (
                    <tr key={pkg.id}>
                      <td className="table-sno-col">{startIndex + idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-circle-btn is-view"
                            onClick={() => onViewPackage(pkg)}
                            title="View pooja package details"
                            aria-label={`View ${pkg.packagename}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditPackage(pkg)}
                            title="Edit pooja package"
                            aria-label={`Edit ${pkg.packagename}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete pooja package "${pkg.packagename}"?`
                                )
                              ) {
                                onDeletePackage(pkg.id, pkg.packagename);
                              }
                            }}
                            title="Delete pooja package"
                            aria-label={`Delete ${pkg.packagename}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="table-primary-cell">{pkg.packagename}</div>
                      </td>
                      <td className="price-tag">&#8377;{pkg.packagecost}</td>
                      <td>{pkg.specifications}</td>
                      <td>
                        <span className="event-count-badge">
                          {templeTotal} {templeTotal === 1 ? 'Temple' : 'Temples'}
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
          Showing {pagedPackages.length} from {filteredPackages.length} data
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
