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

export function SpecificPoojasPage({
  specificPoojas,
  categories = [],
  subCategories = [],
  filters = { categoryid: '', subcategoryid: '', status: 'active' },
  pagination,
  isLoading = false,
  globalSearch,
  defaultPageSize = 10,
  onFilterChange,
  onPageChange,
  onAddSpecificPooja,
  onViewSpecificPooja,
  onEditSpecificPooja,
  onAssignTemple,
  onDeleteSpecificPooja,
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

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const catName = (categoryNameMap.get(String(item.categoryid)) || '').toLowerCase();
    const subName = (subCategoryNameMap.get(String(item.subcategoryid)) || '').toLowerCase();
    return (
      (item.poojaname || item.specificpoojaname || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      (item.status || '').toLowerCase().includes(q) ||
      catName.includes(q) ||
      subName.includes(q)
    );
  };

  const filteredSpecificPoojas = specificPoojas.filter(
    (item) =>
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
  );

  const hasLocalSearch = Boolean(tableSearch.trim() || (globalSearch || '').trim());
  const useServerPaging =
    Boolean(onPageChange) &&
    !hasLocalSearch &&
    (pagination?.totalPages || 1) > 1;

  const totalPages = useServerPaging
    ? Math.max(1, pagination.totalPages)
    : Math.max(1, Math.ceil(filteredSpecificPoojas.length / pageSize));
  const safePage = useServerPaging
    ? Math.min(pagination.currentPage || 1, totalPages)
    : Math.min(currentPage, totalPages);
  const startIndex = useServerPaging
    ? (safePage - 1) * (pagination.perPage || specificPoojas.length || pageSize)
    : (safePage - 1) * pageSize;
  const pagedItems = useServerPaging
    ? filteredSpecificPoojas
    : filteredSpecificPoojas.slice(startIndex, startIndex + pageSize);
  const totalSummaryCount = useServerPaging
    ? pagination.totalItems
    : filteredSpecificPoojas.length;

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
              Showing {totalSummaryCount} Specific Poojas
            </div>
            <div className="filter-summary-sub">
              Poojas &bull; Dedicated Specific Poojas Catalog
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
          searchPlaceholder="Search specific pooja, category, description..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {isLoading ? (
            <div className="empty-state">
              <p className="empty-state-title">Loading Specific Poojas...</p>
              <p>Fetching specific pooja records from the server.</p>
            </div>
          ) : pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Specific Poojas Found</p>
              <p>Try adjusting filters or click Add Specific Pooja.</p>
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
                  <th>Description</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item, idx) => {
                  const title = item.poojaname || item.specificpoojaname;
                  const catName =
                    categoryNameMap.get(String(item.categoryid)) ||
                    `Category #${item.categoryid || '—'}`;
                  const subName =
                    subCategoryNameMap.get(String(item.subcategoryid)) ||
                    `Sub Category #${item.subcategoryid || '—'}`;
                  const isActive = (item.status || '').toLowerCase() === 'active';

                  return (
                    <tr key={item.id}>
                      <td className="table-sno-col">{startIndex + idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-circle-btn is-view"
                            onClick={() => onViewSpecificPooja(item)}
                            title="View specific pooja details"
                            aria-label={`View ${title}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditSpecificPooja(item)}
                            title="Edit specific pooja"
                            aria-label={`Edit ${title}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-assign"
                            onClick={() => onAssignTemple && onAssignTemple(item)}
                            title="Assign temples"
                            aria-label={`Assign temples for ${title}`}
                          >
                            <TempleIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete specific pooja "${title}"?`
                                )
                              ) {
                                onDeleteSpecificPooja(item.id, title);
                              }
                            }}
                            title="Delete specific pooja"
                            aria-label={`Delete ${title}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={title}
                            className="gvt-temple-thumb"
                          />
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <div className="table-primary-cell">{title}</div>
                      </td>
                      <td>
                        <div>{catName}</div>
                        <div className="table-sub-text">{subName}</div>
                      </td>
                      <td>
                        <div className="table-cell-clamp">
                          {item.description || '—'}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`status-pill-outline ${
                            isActive ? 'is-active' : 'is-secondary'
                          }`}
                        >
                          {item.status || 'active'}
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
          Showing {pagedItems.length} from {totalSummaryCount} data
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
