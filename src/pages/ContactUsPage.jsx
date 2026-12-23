import { useState } from 'react';
import { EyeIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

function getContactStatusClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'resolved') return 'status-pill-outline is-active';
  if (s === 'in progress') return 'status-pill-outline is-amber';
  return 'status-pill-outline is-secondary';
}

export function ContactUsPage({
  contacts = [],
  globalSearch,
  defaultPageSize = 10,
  onViewContact,
  onNotify,
}) {
  const [fromDateInput, setFromDateInput] = useState('');
  const [toDateInput, setToDateInput] = useState('');
  const [appliedRange, setAppliedRange] = useState({ from: '', to: '' });

  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const handleFetchByDate = (e) => {
    e.preventDefault();
    if (fromDateInput && toDateInput && fromDateInput > toDateInput) {
      if (onNotify) onNotify('From Date cannot be later than To Date.', 'error');
      return;
    }

    const nextRange = { from: fromDateInput, to: toDateInput };
    setAppliedRange(nextRange);
    setCurrentPage(1);

    if (onNotify) {
      const count = contacts.filter((item) => {
        if (nextRange.from && item.contactDateIso < nextRange.from) return false;
        if (nextRange.to && item.contactDateIso > nextRange.to) return false;
        return true;
      }).length;
      onNotify(`Fetched ${count} contact(s) for selected dates.`, 'success');
    }
  };

  const handleResetFilters = () => {
    setFromDateInput('');
    setToDateInput('');
    setAppliedRange({ from: '', to: '' });
    setTableSearch('');
    setCurrentPage(1);
    if (onNotify) onNotify('Showing all contacts.', 'success');
  };

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.name || '').toLowerCase().includes(q) ||
      (item.email || '').toLowerCase().includes(q) ||
      (item.phone || '').toLowerCase().includes(q) ||
      (item.category || '').toLowerCase().includes(q) ||
      (item.subject || '').toLowerCase().includes(q) ||
      (item.message || '').toLowerCase().includes(q) ||
      (item.status || '').toLowerCase().includes(q) ||
      (item.contactDateLabel || '').toLowerCase().includes(q)
    );
  };

  const filteredContacts = contacts.filter((item) => {
    if (appliedRange.from && item.contactDateIso < appliedRange.from) return false;
    if (appliedRange.to && item.contactDateIso > appliedRange.to) return false;
    return (
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredContacts.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedContacts = filteredContacts.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <section className="orders-fetch-card" aria-label="Contact Us Date Range Filter">
        <div className="orders-fetch-header">
          <div>
            <div className="filter-summary-title">
              Showing {filteredContacts.length} Contacts
            </div>
            <div className="filter-summary-sub">
              Filter Contact Us submissions by From Date &amp; To Date
            </div>
          </div>
        </div>

        <form className="orders-fetch-form" onSubmit={handleFetchByDate}>
          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="contacts-from-date">
              From Date
            </label>
            <input
              id="contacts-from-date"
              type="date"
              className="form-input"
              value={fromDateInput}
              onChange={(e) => setFromDateInput(e.target.value)}
            />
          </div>

          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="contacts-to-date">
              To Date
            </label>
            <input
              id="contacts-to-date"
              type="date"
              className="form-input"
              value={toDateInput}
              onChange={(e) => setToDateInput(e.target.value)}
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

      <section className="table-card-surface" aria-label="Contacts List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search name, email, phone, subject, message..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />

        <div className="table-scroll">
          {pagedContacts.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Contacts Found</p>
              <p>Try widening From Date / To Date or clearing your search query.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Date</th>
                  <th>Name</th>
                  <th>Email &amp; Phone</th>
                  <th>Subject</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pagedContacts.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="table-sno-col">{startIndex + idx + 1}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-circle-btn is-view"
                          onClick={() => onViewContact(item)}
                          title="View contact details"
                          aria-label={`View contact from ${item.name}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>{item.contactDateLabel}</td>
                    <td>
                      <div className="table-primary-cell">{item.name}</div>
                    </td>
                    <td>
                      <div>{item.email}</div>
                      <div className="table-sub-text">{item.phone}</div>
                    </td>
                    <td>
                      <div>{item.subject}</div>
                      <div className="table-sub-text">{item.category}</div>
                    </td>
                    <td>
                      <span className={getContactStatusClass(item.status)}>
                        {item.status}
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
          Showing {pagedContacts.length} from {filteredContacts.length} data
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
