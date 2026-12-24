import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TableToolbar } from '../components/TableToolbar';

export function TemplesPage({
  temples,
  pagination,
  isLoading = false,
  globalSearch,
  defaultPageSize = 10,
  onPageChange,
  onAddTemple,
  onViewTemple,
  onEditTemple,
  onDeleteTemple,
}) {
  const [draftStateFilter, setDraftStateFilter] = useState('');
  const [draftSortOrder, setDraftSortOrder] = useState('newest');
  const [stateFilter, setStateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const uniqueStates = Array.from(
    new Set(temples.map((t) => t.state).filter(Boolean))
  ).sort();
  const quickStatePills = uniqueStates.slice(0, 3);

  const matchesTempleQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.templename || '').toLowerCase().includes(q) ||
      (item.nearestdown || '').toLowerCase().includes(q) ||
      (item.maindiety || '').toLowerCase().includes(q) ||
      (item.district || '').toLowerCase().includes(q) ||
      (item.state || '').toLowerCase().includes(q) ||
      (item.location || '').toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q)
    );
  };

  const filteredTemples = temples
    .filter((item) => {
      if (stateFilter && item.state !== stateFilter) return false;
      if (!matchesTempleQuery(item, globalSearch || '')) return false;
      if (!matchesTempleQuery(item, tableSearch)) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortOrder === 'price-asc') return Number(a.price) - Number(b.price);
      if (sortOrder === 'price-desc') return Number(b.price) - Number(a.price);
      return 0;
    });

  const hasLocalFilter = Boolean(
    stateFilter || tableSearch.trim() || (globalSearch || '').trim()
  );
  const useServerPaging =
    Boolean(onPageChange) &&
    !hasLocalFilter &&
    (pagination?.totalPages || 1) > 1;

  const totalPages = useServerPaging
    ? Math.max(1, pagination.totalPages)
    : Math.max(1, Math.ceil(filteredTemples.length / pageSize));
  const safePage = useServerPaging
    ? Math.min(pagination.currentPage || 1, totalPages)
    : Math.min(currentPage, totalPages);
  const startIndex = useServerPaging
    ? (safePage - 1) * (pagination.perPage || temples.length || pageSize)
    : (safePage - 1) * pageSize;
  const pagedTemples = useServerPaging
    ? filteredTemples
    : filteredTemples.slice(startIndex, startIndex + pageSize);
  const totalSummaryCount = useServerPaging
    ? pagination.totalItems
    : filteredTemples.length;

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
              Showing {totalSummaryCount} Temples
            </div>
            <div className="filter-summary-sub">Based on EPrarthana catalog</div>
          </div>

          <div className="filter-pills-group" role="tablist" aria-label="Filter by state">
            <button
              type="button"
              className={`filter-pill ${draftStateFilter === '' ? 'is-active' : ''}`}
              onClick={() => {
                setDraftStateFilter('');
              }}
            >
              All
            </button>
            {quickStatePills.map((st) => (
              <button
                key={st}
                type="button"
                className={`filter-pill ${draftStateFilter === st ? 'is-active' : ''}`}
                onClick={() => {
                  setDraftStateFilter(st);
                }}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-bar-right">
          <SearchableSelect
            variant="toolbar"
            value={draftStateFilter}
            options={[
              { value: '', label: 'All States' },
              ...uniqueStates.map((st) => ({ value: st, label: st })),
            ]}
            onChange={(nextState) => {
              setDraftStateFilter(nextState);
            }}
            placeholder="All States"
            searchPlaceholder="Search state..."
            ariaLabel="Select state filter"
          />

          <SearchableSelect
            variant="toolbar"
            value={draftSortOrder}
            options={[
              { value: 'newest', label: 'Newest' },
              { value: 'price-asc', label: 'Price: Low to High' },
              { value: 'price-desc', label: 'Price: High to Low' },
            ]}
            onChange={(nextSort) => setDraftSortOrder(nextSort)}
            placeholder="Sort temples"
            searchPlaceholder="Search sort option..."
            ariaLabel="Sort temples"
          />

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setStateFilter(draftStateFilter);
              setSortOrder(draftSortOrder);
              setCurrentPage(1);
            }}
          >
            Fetch
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddTemple}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Temple</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Temples Directory">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search temples, deity, town, location..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {isLoading ? (
            <div className="empty-state">
              <p className="empty-state-title">Loading Temples...</p>
              <p>Fetching temple records from the server.</p>
            </div>
          ) : pagedTemples.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Temples Found</p>
              <p>Adjust your search filters or click Add Temple.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Image</th>
                  <th>Temple</th>
                  <th>Main Deity</th>
                  <th>Nearest Town &amp; Location</th>
                  <th>District &amp; State</th>
                  <th>Price</th>
                  <th>Lead Time</th>
                </tr>
              </thead>
              <tbody>
                {pagedTemples.map((temple, idx) => (
                  <tr key={temple.id}>
                    <td className="table-sno-col">{startIndex + idx + 1}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-circle-btn is-view"
                          onClick={() => onViewTemple(temple)}
                          title="View temple"
                          aria-label={`View ${temple.templename}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => onEditTemple(temple)}
                          title="Edit temple"
                          aria-label={`Edit ${temple.templename}`}
                        >
                          <EditIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn is-danger"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete temple "${temple.templename}"?`
                              )
                            ) {
                              onDeleteTemple(temple.id, temple.templename);
                            }
                          }}
                          title="Delete temple"
                          aria-label={`Delete ${temple.templename}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>
                      {temple.thumbnailimage ? (
                        <img
                          src={temple.thumbnailimage}
                          alt={temple.templename}
                          className="gvt-temple-thumb"
                        />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <div className="table-entity-cell">
                        <div className="table-primary-cell">{temple.templename}</div>
                      </div>
                    </td>
                    <td>
                      <div>{temple.maindiety}</div>
                      {temple.otherdieties.length > 0 && (
                        <div className="table-sub-text">
                          Other: {temple.otherdieties.join(', ')}
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{temple.nearestdown}</div>
                      <div className="table-sub-text">{temple.location}</div>
                    </td>
                    <td>
                      <div>{temple.district}</div>
                      <div className="table-sub-text">{temple.state}</div>
                    </td>
                    <td className="price-tag">&#8377;{temple.price}</td>
                    <td>
                      <span className="status-pill-outline is-amber">
                        {temple.leadtime}
                      </span>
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
          Showing {pagedTemples.length} from {totalSummaryCount} data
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
