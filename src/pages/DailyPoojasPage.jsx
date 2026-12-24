import { useMemo, useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';
import { getCurrentMonthDateRange } from '../models/DailyPoojaModel';

export function DailyPoojasPage({
  dailyPoojas = [],
  categories = [],
  subCategories = [],
  filters = getCurrentMonthDateRange(),
  isLoading = false,
  globalSearch,
  defaultPageSize = 10,
  onFilterChange,
  onAddDailyPooja,
  onViewDailyPooja,
  onEditDailyPooja,
  onDeleteDailyPooja,
  onNotify,
}) {
  const safeItems = Array.isArray(dailyPoojas) ? dailyPoojas : [];

  const [fromDateInput, setFromDateInput] = useState(filters?.fromdate || '');
  const [toDateInput, setToDateInput] = useState(filters?.todate || '');
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const categoryMap = useMemo(
    () => new Map(categories.map((cat) => [String(cat.id), cat.categoryname])),
    [categories]
  );

  const subCategoryMap = useMemo(
    () =>
      new Map(
        subCategories.map((sub) => [String(sub.id), sub.subcategoryname])
      ),
    [subCategories]
  );

  const matchesQuery = (item, query) => {
    const q = String(query || '')
      .trim()
      .toLowerCase();
    if (!q) return true;

    const catName = (categoryMap.get(String(item.categoryid)) || '').toLowerCase();
    const subName = (
      subCategoryMap.get(String(item.subcategoryid)) || ''
    ).toLowerCase();
    const matchesTemple = (item.temples || []).some(
      (t) =>
        (t.templename || '').toLowerCase().includes(q) ||
        (t.location || '').toLowerCase().includes(q) ||
        (t.price ?? '').toString().toLowerCase().includes(q)
    );
    return (
      (item.poojadate || '').toLowerCase().includes(q) ||
      catName.includes(q) ||
      subName.includes(q) ||
      matchesTemple
    );
  };

  const filteredItems = safeItems.filter(
    (item) =>
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedItems = filteredItems.slice(startIndex, startIndex + pageSize);

  const handleFetchByDate = (e) => {
    e.preventDefault();
    if (fromDateInput && toDateInput && fromDateInput > toDateInput) {
      if (onNotify) onNotify('From Date cannot be later than To Date.', 'error');
      return;
    }
    setCurrentPage(1);
    if (onFilterChange) {
      onFilterChange({
        fromdate: fromDateInput,
        todate: toDateInput,
      });
    }
  };

  const handleResetMonth = () => {
    const currentRange = getCurrentMonthDateRange();
    setFromDateInput(currentRange.fromdate);
    setToDateInput(currentRange.todate);
    setTableSearch('');
    setCurrentPage(1);
    if (onFilterChange) {
      onFilterChange(currentRange);
    }
  };

  return (
    <div className="page-content">
      <section
        className="orders-fetch-card"
        aria-label="Filter Daily Pooja Schedules"
      >
        <div className="orders-fetch-header">
          <div>
            <div className="filter-summary-title">
              Showing {filteredItems.length} Daily Pooja Schedules
            </div>
            <div className="filter-summary-sub">
              Poojas &bull; Daily Pooja Temple List ({filters?.fromdate || '—'}{' '}
              to {filters?.todate || '—'})
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddDailyPooja}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Daily Pooja</span>
          </button>
        </div>

        <form className="orders-fetch-form" onSubmit={handleFetchByDate}>
          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="daily-filter-from">
              From Date
            </label>
            <input
              id="daily-filter-from"
              type="date"
              className="form-input"
              value={fromDateInput}
              onChange={(e) => setFromDateInput(e.target.value)}
            />
          </div>

          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="daily-filter-to">
              To Date
            </label>
            <input
              id="daily-filter-to"
              type="date"
              className="form-input"
              value={toDateInput}
              onChange={(e) => setToDateInput(e.target.value)}
            />
          </div>

          <div className="orders-fetch-actions">
            <button type="submit" className="btn btn-primary">
              Fetch Details
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleResetMonth}
            >
              Current Month
            </button>
          </div>
        </form>
      </section>

      <section className="table-card-surface" aria-label="Daily Pooja List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search date, category, temple, location..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {isLoading ? (
            <div className="empty-state">
              <p className="empty-state-title">Loading Daily Poojas...</p>
              <p>Fetching daily pooja temple schedules from the server.</p>
            </div>
          ) : pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Daily Pooja Records Found</p>
              <p>Try adjusting the date range or click Add Daily Pooja.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Category / Sub Category</th>
                  <th>Pooja Date</th>
                  <th>Temples</th>
                  <th>Temple Count</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item, idx) => {
                  const templeList = item.temples || [];
                  const catName =
                    categoryMap.get(String(item.categoryid)) ||
                    `Category #${item.categoryid || '—'}`;
                  const subName =
                    subCategoryMap.get(String(item.subcategoryid)) ||
                    `Sub Category #${item.subcategoryid || '—'}`;
                  const templeNames = templeList
                    .map((t) => {
                      const loc = t.location ? ` (${t.location})` : '';
                      const pr = t.price ? ` - ₹${t.price}` : '';
                      return `${t.templename || ''}${loc}${pr}`;
                    })
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <tr key={item.id}>
                      <td className="table-sno-col">{startIndex + idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-circle-btn is-view"
                            onClick={() => onViewDailyPooja(item)}
                            title="View daily pooja details"
                            aria-label={`View daily pooja ${item.poojadate}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditDailyPooja(item)}
                            title="Edit daily pooja"
                            aria-label={`Edit daily pooja ${item.poojadate}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete daily pooja list for "${item.poojadate}"?`
                                )
                              ) {
                                onDeleteDailyPooja(item.id, item.poojadate);
                              }
                            }}
                            title="Delete daily pooja"
                            aria-label={`Delete daily pooja ${item.poojadate}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="table-primary-cell">{catName}</div>
                        <div className="table-sub-text">{subName}</div>
                      </td>
                      <td>
                        <span className="status-pill-outline is-amber">
                          {item.poojadate}
                        </span>
                      </td>
                      <td>
                        <div className="table-cell-clamp">
                          {templeNames || '—'}
                        </div>
                      </td>
                      <td>
                        <span className="event-count-badge">
                          {templeList.length}{' '}
                          {templeList.length === 1 ? 'Temple' : 'Temples'}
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
                  className={`pagination-page-num ${
                    pageNum === safePage ? 'is-current' : ''
                  }`}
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
