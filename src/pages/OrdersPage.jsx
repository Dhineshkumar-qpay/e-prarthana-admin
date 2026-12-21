import { useState } from 'react';
import { EyeIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TableToolbar } from '../components/TableToolbar';
import { ORDER_MONTH_PRESETS } from '../data/initialData';

function getStatusPillClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'shipped' || s === 'delivered' || s === 'completed') {
    return 'status-pill-outline is-active';
  }
  if (s === 'inprocess' || s === 'processing') {
    return 'status-pill-outline is-amber';
  }
  return 'status-pill-outline is-secondary';
}

export function OrdersPage({
  orders = [],
  globalSearch,
  defaultPageSize = 10,
  onViewOrder,
  onNotify,
}) {
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [fromDateInput, setFromDateInput] = useState('');
  const [toDateInput, setToDateInput] = useState('');
  const [appliedRange, setAppliedRange] = useState({ from: '', to: '' });

  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const handleMonthChange = (nextMonthVal) => {
    const preset =
      ORDER_MONTH_PRESETS.find((p) => p.value === nextMonthVal) ||
      ORDER_MONTH_PRESETS[0];
    setSelectedMonth(preset.value);
    setFromDateInput(preset.from);
    setToDateInput(preset.to);
    setAppliedRange({ from: preset.from, to: preset.to });
    setCurrentPage(1);

    if (onNotify) {
      const count = orders.filter((item) => {
        if (preset.from && item.orderDateIso < preset.from) return false;
        if (preset.to && item.orderDateIso > preset.to) return false;
        return true;
      }).length;
      onNotify(`Fetched ${count} order(s) for ${preset.label}.`, 'success');
    }
  };

  const handleFetchByDate = (e) => {
    e.preventDefault();
    if (fromDateInput && toDateInput && fromDateInput > toDateInput) {
      if (onNotify) onNotify('From Date cannot be later than To Date.', 'error');
      return;
    }

    const nextRange = { from: fromDateInput, to: toDateInput };
    setAppliedRange(nextRange);
    setSelectedMonth('');
    setCurrentPage(1);

    if (onNotify) {
      const count = orders.filter((item) => {
        if (nextRange.from && item.orderDateIso < nextRange.from) return false;
        if (nextRange.to && item.orderDateIso > nextRange.to) return false;
        return true;
      }).length;
      onNotify(`Fetched ${count} order(s) for selected dates.`, 'success');
    }
  };

  const handleResetFilters = () => {
    setSelectedMonth('all');
    setFromDateInput('');
    setToDateInput('');
    setAppliedRange({ from: '', to: '' });
    setTableSearch('');
    setCurrentPage(1);
    if (onNotify) onNotify('Showing all orders.', 'success');
  };

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.orderNo || '').toLowerCase().includes(q) ||
      (item.shortOrderNo || '').toLowerCase().includes(q) ||
      (item.customerName || '').toLowerCase().includes(q) ||
      (item.email || '').toLowerCase().includes(q) ||
      (item.templeName || '').toLowerCase().includes(q) ||
      (item.orderStatus || '').toLowerCase().includes(q) ||
      (item.orderDateLabel || '').toLowerCase().includes(q)
    );
  };

  const filteredOrders = orders.filter((item) => {
    if (appliedRange.from && item.orderDateIso < appliedRange.from) return false;
    if (appliedRange.to && item.orderDateIso > appliedRange.to) return false;
    return (
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedOrders = filteredOrders.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <section className="orders-fetch-card" aria-label="Monthly & Date Range Order Filter">
        <div className="orders-fetch-header">
          <div>
            <div className="filter-summary-title">
              Showing {filteredOrders.length} Orders
            </div>
            <div className="filter-summary-sub">
              Fetch orders monthly or by custom From Date &amp; To Date
            </div>
          </div>
        </div>

        <form className="orders-fetch-form" onSubmit={handleFetchByDate}>
          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="orders-month-select">
              Select Month
            </label>
            <SearchableSelect
              id="orders-month-select"
              value={selectedMonth}
              options={ORDER_MONTH_PRESETS.map((p) => ({
                value: p.value,
                label: p.label,
              }))}
              onChange={handleMonthChange}
              placeholder="Custom Date Range"
              searchPlaceholder="Search month..."
              ariaLabel="Select Month"
            />
          </div>

          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="orders-from-date">
              From Date
            </label>
            <input
              id="orders-from-date"
              type="date"
              className="form-input"
              value={fromDateInput}
              onChange={(e) => {
                setFromDateInput(e.target.value);
                setSelectedMonth('');
              }}
            />
          </div>

          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="orders-to-date">
              To Date
            </label>
            <input
              id="orders-to-date"
              type="date"
              className="form-input"
              value={toDateInput}
              onChange={(e) => {
                setToDateInput(e.target.value);
                setSelectedMonth('');
              }}
            />
          </div>

          <div className="orders-fetch-actions">
            <button type="submit" className="btn btn-primary">
              Fetch
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleResetFilters}
            >
              Reset
            </button>
          </div>
        </form>
      </section>

      <section className="table-card-surface" aria-label="Orders List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search order no, customer, email, temple..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedOrders.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Orders Found</p>
              <p>Try selecting a different month or widening From Date / To Date.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Order No</th>
                  <th>Order Date</th>
                  <th>Customer &amp; Email</th>
                  <th>Temple / Pooja</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pagedOrders.map((ord, idx) => (
                  <tr key={ord.id}>
                    <td className="table-sno-col">{startIndex + idx + 1}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-circle-btn is-view"
                          onClick={() => onViewOrder(ord)}
                          title="View order details"
                          aria-label={`View ${ord.orderNo}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="table-primary-cell">{ord.orderNo}</div>
                    </td>
                    <td>{ord.orderDateLabel}</td>
                    <td>
                      <div>{ord.customerName}</div>
                      <div className="table-sub-text">{ord.email}</div>
                    </td>
                    <td>{ord.templeName}</td>
                    <td className="price-tag">&#8377;{ord.amount}</td>
                    <td>
                      <span className={getStatusPillClass(ord.orderStatus)}>
                        {ord.orderStatus}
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
          Showing {pagedOrders.length} from {filteredOrders.length} data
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
