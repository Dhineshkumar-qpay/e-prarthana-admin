import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TableToolbar } from '../components/TableToolbar';
import { FAMOUS_TEMPLE_DEITY_CATEGORIES } from '../data/initialData';

export function FamousTemplesPage({
  famousTemples,
  globalSearch,
  defaultPageSize = 10,
  onAddFamousTemple,
  onViewFamousTemple,
  onEditFamousTemple,
  onDeleteFamousTemple,
}) {
  const [draftDeityFilter, setDraftDeityFilter] = useState('');
  const [deityFilter, setDeityFilter] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const matchesQuery = (item, query) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.templeName || '').toLowerCase().includes(q) ||
      (item.deityCategory || '').toLowerCase().includes(q) ||
      (item.mainDeity || '').toLowerCase().includes(q) ||
      (item.otherDeities || '').toLowerCase().includes(q) ||
      (item.location || '').toLowerCase().includes(q) ||
      (item.nearestTown || '').toLowerCase().includes(q) ||
      (item.district || '').toLowerCase().includes(q) ||
      (item.state || '').toLowerCase().includes(q) ||
      (item.poojaCost || '').toString().toLowerCase().includes(q)
    );
  };

  const filteredItems = famousTemples.filter((item) => {
    if (deityFilter && item.deityCategory !== deityFilter) return false;
    return (
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedItems = filteredItems.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredItems.length} Most Famous Temples
            </div>
            <div className="filter-summary-sub">
              Shopping &bull; Top Temples by Deity &amp; Sacred Shrines
            </div>
          </div>
        </div>

        <div className="filter-bar-right">
          <SearchableSelect
            variant="toolbar"
            value={draftDeityFilter}
            options={FAMOUS_TEMPLE_DEITY_CATEGORIES}
            onChange={(nextDeity) => {
              setDraftDeityFilter(nextDeity);
            }}
            placeholder="By Deity: All"
            searchPlaceholder="Search deity category..."
            allowClear
            ariaLabel="Filter by Deity"
          />

          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setDeityFilter(draftDeityFilter);
              setCurrentPage(1);
            }}
          >
            Fetch
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddFamousTemple}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Famous Temple</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Famous Temples List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search temple, deity, location, district..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Famous Temples Found</p>
              <p>Try clearing your filters or click Add Famous Temple.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Image</th>
                  <th>Temple Name</th>
                  <th>Deity &amp; Category</th>
                  <th>Location &amp; District</th>
                  <th>Pooja Cost</th>
                  <th>Lead Time</th>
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
                          onClick={() => onViewFamousTemple(item)}
                          title="More details"
                          aria-label={`View ${item.templeName}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => onEditFamousTemple(item)}
                          title="Edit famous temple"
                          aria-label={`Edit ${item.templeName}`}
                        >
                          <EditIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn is-danger"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete famous temple "${item.templeName}"?`
                              )
                            ) {
                              onDeleteFamousTemple(item.id, item.templeName);
                            }
                          }}
                          title="Delete famous temple"
                          aria-label={`Delete ${item.templeName}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.templeName}
                          className="gvt-temple-thumb"
                        />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <div className="table-primary-cell">{item.templeName}</div>
                    </td>
                    <td>
                      <div>{item.mainDeity}</div>
                      <div className="table-sub-text">
                        Category: {item.deityCategory}
                      </div>
                    </td>
                    <td>
                      <div>{item.location}</div>
                      <div className="table-sub-text">
                        {[item.district, item.state].filter(Boolean).join(', ')}
                      </div>
                    </td>
                    <td className="price-tag">&#8377;{item.poojaCost}</td>
                    <td>
                      <span className="status-pill-outline is-amber">
                        {item.leadTime}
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
