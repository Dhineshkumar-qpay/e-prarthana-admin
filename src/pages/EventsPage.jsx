import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TableToolbar } from '../components/TableToolbar';

export function EventsPage({
  events,
  globalSearch,
  defaultPageSize = 10,
  onAddEvent,
  onViewEvent,
  onEditEvent,
  onDeleteEvent,
}) {
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const getEventYear = (evt) =>
    evt?.year || (evt?.eventdate ? evt.eventdate.slice(0, 4) : '—');

  const matchesEventQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const matchesTemple = (item.eventtemple || []).some(
      (t) =>
        (t.templename || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q) ||
        (t.price || '').toString().toLowerCase().includes(q)
    );
    return (
      (item.eventname || '').toLowerCase().includes(q) ||
      (item.eventdescription || '').toLowerCase().includes(q) ||
      (item.eventdate || '').toLowerCase().includes(q) ||
      (item.eventprice || '').toString().toLowerCase().includes(q) ||
      getEventYear(item).toLowerCase().includes(q) ||
      matchesTemple
    );
  };

  const filteredEvents = events.filter(
    (item) =>
      matchesEventQuery(item, globalSearch || '') &&
      matchesEventQuery(item, tableSearch)
  );

  const totalPages = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedEvents = filteredEvents.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredEvents.length} Events
            </div>
            <div className="filter-summary-sub">Festival &amp; Special Pooja Schedule</div>
          </div>
        </div>

        <div className="filter-bar-right">
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddEvent}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Events List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search events, year, temple..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedEvents.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Events Found</p>
              <p>Try clearing your search or click Add Event.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Event Name</th>
                  <th>Event Date</th>
                  <th>Year</th>
                  <th>Event Price</th>
                  <th>Temples</th>
                </tr>
              </thead>
              <tbody>
                {pagedEvents.map((evt, idx) => {
                  const templeTotal = (evt.eventtemple || []).length;
                  return (
                    <tr key={evt.id}>
                      <td className="table-sno-col">{startIndex + idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            type="button"
                            className="icon-circle-btn is-view"
                            onClick={() => onViewEvent(evt)}
                            title="View event details"
                            aria-label={`View ${evt.eventname}`}
                          >
                            <EyeIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn"
                            onClick={() => onEditEvent(evt)}
                            title="Edit event"
                            aria-label={`Edit ${evt.eventname}`}
                          >
                            <EditIcon className="icon-circle-svg" />
                          </button>
                          <button
                            type="button"
                            className="icon-circle-btn is-danger"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Are you sure you want to delete event "${evt.eventname}"?`
                                )
                              ) {
                                onDeleteEvent(evt.id, evt.eventname);
                              }
                            }}
                            title="Delete event"
                            aria-label={`Delete ${evt.eventname}`}
                          >
                            <TrashIcon className="icon-circle-svg" />
                          </button>
                        </div>
                      </td>
                      <td>
                        <div className="table-primary-cell">{evt.eventname}</div>
                      </td>
                      <td>
                        <span className="status-pill-outline is-amber">{evt.eventdate}</span>
                      </td>
                      <td>{getEventYear(evt)}</td>
                      <td>{evt.eventprice ? `₹${evt.eventprice}` : '—'}</td>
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
          Showing {pagedEvents.length} from {filteredEvents.length} data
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
