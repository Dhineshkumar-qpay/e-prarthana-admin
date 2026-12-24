import { useState } from 'react';
import {
  EditIcon,
  EyeIcon,
  PlusIcon,
  TempleIcon,
  TrashIcon,
} from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TableToolbar } from '../components/TableToolbar';

export function PoojaPackagesPage({
  poojaPackages,
  categories = [],
  subCategories = [],
  filters = { categoryid: '', subcategoryid: '', status: 'active' },
  pagination,
  isLoading = false,
  globalSearch,
  defaultPageSize = 10,
  onFilterChange,
  onPageChange,
  onAddPackage,
  onViewPackage,
  onEditPackage,
  onAssignTemple,
  onDeletePackage,
}) {
  const [draftFilters, setDraftFilters] = useState(() => ({
    categoryid: String(filters?.categoryid || ''),
    subcategoryid: String(filters?.subcategoryid || ''),
    status: filters?.status ?? 'active',
  }));
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const categoryNameMap = new Map(
    categories.map((cat) => [String(cat.id), cat.categoryname || cat.name])
  );
  const subCategoryNameMap = new Map(
    subCategories.map((sub) => [
      String(sub.id),
      sub.subcategoryname || sub.name,
    ])
  );

  const visibleSubCategories = draftFilters.categoryid
    ? subCategories.filter(
        (sub) =>
          String(sub.categoryid ?? sub.mainCategoryId) ===
          String(draftFilters.categoryid)
      )
    : subCategories;

  const matchesPackageQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const catName = (categoryNameMap.get(String(item.categoryid)) || '').toLowerCase();
    const subName = (subCategoryNameMap.get(String(item.subcategoryid)) || '').toLowerCase();
    const specText = Array.isArray(item.specifications)
      ? item.specifications.join(' ').toLowerCase()
      : String(item.specifications || '').toLowerCase();

    return (
      (item.poojaname || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      (item.packageprice || '').toString().toLowerCase().includes(q) ||
      (item.status || '').toLowerCase().includes(q) ||
      catName.includes(q) ||
      subName.includes(q) ||
      specText.includes(q)
    );
  };

  const filteredPackages = poojaPackages.filter(
    (item) =>
      matchesPackageQuery(item, globalSearch || '') &&
      matchesPackageQuery(item, tableSearch)
  );

  const hasLocalSearch = Boolean(tableSearch.trim() || (globalSearch || '').trim());
  const useServerPaging =
    Boolean(onPageChange) &&
    !hasLocalSearch &&
    (pagination?.totalPages || 1) > 1;

  const totalPages = useServerPaging
    ? Math.max(1, pagination.totalPages)
    : Math.max(1, Math.ceil(filteredPackages.length / pageSize));
  const safePage = useServerPaging
    ? Math.min(pagination.currentPage || 1, totalPages)
    : Math.min(currentPage, totalPages);
  const startIndex = useServerPaging
    ? (safePage - 1) * (pagination.perPage || poojaPackages.length || pageSize)
    : (safePage - 1) * pageSize;
  const pagedPackages = useServerPaging
    ? filteredPackages
    : filteredPackages.slice(startIndex, startIndex + pageSize);
  const totalSummaryCount = useServerPaging
    ? pagination.totalItems
    : filteredPackages.length;

  const handleSelectPage = (nextPage) => {
    if (useServerPaging) {
      onPageChange(nextPage);
    } else {
      setCurrentPage(nextPage);
    }
  };

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {totalSummaryCount} Pooja Packages
            </div>
            <div className="filter-summary-sub">
              Poojas &bull; Pooja Packages Catalog
            </div>
          </div>
        </div>

        <div className="filter-bar-right">
          <SearchableSelect
            variant="toolbar"
            value={String(draftFilters.categoryid || '')}
            options={[
              { value: '', label: 'All Categories' },
              ...categories.map((cat) => ({
                value: String(cat.id),
                label: cat.categoryname || cat.name,
              })),
            ]}
            onChange={(nextCatId) => {
              setDraftFilters((prev) => ({
                ...prev,
                categoryid: nextCatId,
                subcategoryid: '',
              }));
            }}
            placeholder="All Categories"
            searchPlaceholder="Search category..."
            ariaLabel="Filter by category"
          />

          <SearchableSelect
            variant="toolbar"
            value={String(draftFilters.subcategoryid || '')}
            options={[
              { value: '', label: 'All Sub Categories' },
              ...visibleSubCategories.map((sub) => ({
                value: String(sub.id),
                label: sub.subcategoryname || sub.name,
              })),
            ]}
            onChange={(nextSubId) => {
              setDraftFilters((prev) => ({
                ...prev,
                subcategoryid: nextSubId,
              }));
            }}
            placeholder="All Sub Categories"
            searchPlaceholder="Search sub category..."
            ariaLabel="Filter by sub category"
          />

          <SearchableSelect
            variant="toolbar"
            value={String(draftFilters.status ?? '')}
            options={[
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: '', label: 'All Status' },
            ]}
            onChange={(nextStatus) => {
              setDraftFilters((prev) => ({
                ...prev,
                status: nextStatus,
              }));
            }}
            placeholder="Status"
            searchPlaceholder="Search status..."
            ariaLabel="Filter by status"
          />

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setCurrentPage(1);
              if (onFilterChange) {
                onFilterChange(draftFilters);
              }
            }}
          >
            Fetch
          </button>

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
          searchPlaceholder="Search package, category, specifications..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {isLoading ? (
            <div className="empty-state">
              <p className="empty-state-title">Loading Pooja Packages...</p>
              <p>Fetching pooja package records from the server.</p>
            </div>
          ) : pagedPackages.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Pooja Packages Found</p>
              <p>Try adjusting filters or click Add Pooja Package.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Image</th>
                  <th>Pooja Name</th>
                  <th>Category &amp; Sub Category</th>
                  <th>Package Price</th>
                  <th>Specifications</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pagedPackages.map((pkg, idx) => {
                  const catName =
                    categoryNameMap.get(String(pkg.categoryid)) ||
                    `Category #${pkg.categoryid || '—'}`;
                  const subName =
                    subCategoryNameMap.get(String(pkg.subcategoryid)) ||
                    `Sub Category #${pkg.subcategoryid || '—'}`;
                  const specList = Array.isArray(pkg.specifications)
                    ? pkg.specifications
                    : [];
                  const isActive = (pkg.status || '').toLowerCase() === 'active';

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
                            aria-label={`View ${pkg.poojaname}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditPackage(pkg)}
                            title="Edit pooja package"
                            aria-label={`Edit ${pkg.poojaname}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-assign"
                            onClick={() => onAssignTemple && onAssignTemple(pkg)}
                            title="Assign temples"
                            aria-label={`Assign temples for ${pkg.poojaname}`}
                          >
                            <TempleIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete pooja package "${pkg.poojaname}"?`
                                )
                              ) {
                                onDeletePackage(pkg.id, pkg.poojaname);
                              }
                            }}
                            title="Delete pooja package"
                            aria-label={`Delete ${pkg.poojaname}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        {pkg.image ? (
                          <img
                            src={pkg.image}
                            alt={pkg.poojaname}
                            className="gvt-temple-thumb"
                          />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <div className="table-primary-cell">{pkg.poojaname}</div>
                        {pkg.description && (
                          <div className="table-sub-text">{pkg.description}</div>
                        )}
                      </td>
                      <td>
                        <div>{catName}</div>
                        <div className="table-sub-text">{subName}</div>
                      </td>
                      <td className="price-tag">&#8377;{pkg.packageprice}</td>
                      <td>
                        {specList.length > 0 ? (
                          <div>
                            <span className="event-count-badge">
                              {specList.length}{' '}
                              {specList.length === 1 ? 'Item' : 'Items'}
                            </span>
                            <div className="table-sub-text">
                              {specList.join(', ')}
                            </div>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span
                          className={`status-pill-outline ${
                            isActive ? 'is-active' : 'is-secondary'
                          }`}
                        >
                          {pkg.status || 'active'}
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
          Showing {pagedPackages.length} from {totalSummaryCount} data
        </span>

        <div className="pagination-controls">
          <button
            type="button"
            className="pagination-nav-btn"
            disabled={safePage <= 1}
            onClick={() => handleSelectPage(Math.max(1, safePage - 1))}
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
                  onClick={() => handleSelectPage(pageNum)}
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
            onClick={() => handleSelectPage(Math.min(totalPages, safePage + 1))}
          >
            Next &raquo;
          </button>
        </div>
      </div>
    </div>
  );
}
