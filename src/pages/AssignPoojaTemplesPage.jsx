import { useMemo, useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TableToolbar } from '../components/TableToolbar';

const POOJA_TYPE_OPTIONS = [
  { value: '', label: 'All Pooja Types' },
  { value: 'package', label: 'Pooja Packages (package)' },
  { value: 'specific', label: 'Specific Poojas (specific)' },
  { value: 'star_rasi', label: 'Star/Raasi Pooja (star_rasi)' },
  { value: 'monthly', label: 'Monthly Pooja (monthly)' },
];

export function AssignPoojaTemplesPage({
  assignedTemples = [],
  allPoojas = [],
  filters = { poojaid: '', poojadate: '' },
  isLoading = false,
  globalSearch,
  defaultPageSize = 10,
  onFilterChange,
  onAddAssignPoojaTemple,
  onViewAssignPoojaTemple,
  onEditAssignPoojaTemple,
  onDeleteAssignPoojaTemple,
}) {
  const safeTemples = Array.isArray(assignedTemples) ? assignedTemples : [];
  const safePoojas = Array.isArray(allPoojas) ? allPoojas : [];

  const [selectedType, setSelectedType] = useState('');
  const [draftPoojaId, setDraftPoojaId] = useState(() =>
    String(filters?.poojaid || '')
  );
  const [dateInput, setDateInput] = useState(filters?.poojadate || '');
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);

  const visiblePoojas = useMemo(() => {
    const list = Array.isArray(allPoojas) ? allPoojas : [];
    if (!selectedType) return list;
    return list.filter(
      (pooja) =>
        String(pooja.poojatype || '').toLowerCase() === selectedType
    );
  }, [allPoojas, selectedType]);

  const poojaNameMap = useMemo(() => {
    const list = Array.isArray(allPoojas) ? allPoojas : [];
    return new Map(
      list.map((p) => [
        String(p.id),
        `${p.poojaname || ''}${p.poojatype ? ` (${p.poojatype})` : ''}`,
      ])
    );
  }, [allPoojas]);

  const matchesQuery = (item, query) => {
    const q = String(query || '')
      .trim()
      .toLowerCase();
    if (!q) return true;
    const poojaLabel = (poojaNameMap.get(String(item.poojaid)) || '').toLowerCase();
    return (
      String(item.templename || '').toLowerCase().includes(q) ||
      String(item.diety || '').toLowerCase().includes(q) ||
      String(item.location || '').toLowerCase().includes(q) ||
      String(item.description || '').toLowerCase().includes(q) ||
      String(item.poojadate || '').toLowerCase().includes(q) ||
      String(item.price ?? '').toLowerCase().includes(q) ||
      poojaLabel.includes(q)
    );
  };

  const filteredItems = safeTemples.filter(
    (item) =>
      matchesQuery(item, globalSearch || '') &&
      matchesQuery(item, tableSearch)
  );

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedItems = filteredItems.slice(startIndex, startIndex + pageSize);

  const handleFetchByFilter = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    if (onFilterChange) {
      onFilterChange({
        poojaid: draftPoojaId || filters?.poojaid || '',
        poojadate: dateInput,
      });
    }
  };

  const handleResetDate = () => {
    setDateInput('');
    setCurrentPage(1);
    if (onFilterChange) {
      onFilterChange({
        poojaid: draftPoojaId || filters?.poojaid || '',
        poojadate: '',
      });
    }
  };

  return (
    <div className="page-content">
      <section
        className="orders-fetch-card"
        aria-label="Filter Assigned Pooja Temples"
      >
        <div className="orders-fetch-header">
          <div>
            <div className="filter-summary-title">
              Showing {filteredItems.length} Assigned Pooja Temples
            </div>
            <div className="filter-summary-sub">
              Poojas &bull; Fetch assigned temples by Pooja and optional Pooja Date
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddAssignPoojaTemple}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Assign Pooja Temple</span>
          </button>
        </div>

        <form className="orders-fetch-form" onSubmit={handleFetchByFilter}>
          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="assign-filter-type">
              Pooja Type
            </label>
            <SearchableSelect
              id="assign-filter-type"
              value={selectedType}
              options={POOJA_TYPE_OPTIONS}
              onChange={(nextType) => {
                setSelectedType(nextType);
                const listForType = nextType
                  ? safePoojas.filter(
                      (p) =>
                        String(p.poojatype || '').toLowerCase() === nextType
                    )
                  : safePoojas;
                const firstId =
                  listForType.length > 0 ? String(listForType[0].id) : '';
                setDraftPoojaId(firstId);
              }}
              placeholder="All Pooja Types"
              searchPlaceholder="Search pooja type..."
              ariaLabel="Filter by Pooja Type"
            />
          </div>

          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="assign-filter-pooja">
              Select Pooja <span className="form-required">*</span>
            </label>
            <SearchableSelect
              id="assign-filter-pooja"
              value={draftPoojaId}
              options={visiblePoojas.map((pooja) => ({
                value: String(pooja.id),
                label: `${pooja.poojaname || ''} (${pooja.poojatype || ''})`,
              }))}
              onChange={(nextPoojaId) => {
                setDraftPoojaId(nextPoojaId);
              }}
              placeholder="Select Pooja"
              searchPlaceholder="Search pooja..."
              ariaLabel="Select Pooja"
            />
          </div>

          <div className="orders-fetch-field">
            <label className="form-label" htmlFor="assign-filter-date">
              Pooja Date (Optional)
            </label>
            <input
              id="assign-filter-date"
              type="date"
              className="form-input"
              value={dateInput}
              onChange={(e) => setDateInput(e.target.value)}
            />
          </div>

          <div className="orders-fetch-actions">
            <button type="submit" className="btn btn-primary">
              Fetch Details
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleResetDate}
            >
              Clear Date
            </button>
          </div>
        </form>
      </section>

      <section
        className="table-card-surface"
        aria-label="Assigned Pooja Temples List"
      >
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search temple, deity, location, description..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {isLoading ? (
            <div className="empty-state">
              <p className="empty-state-title">Loading Assigned Temples...</p>
              <p>Fetching pooja temple details from the server.</p>
            </div>
          ) : !filters?.poojaid ? (
            <div className="empty-state">
              <p className="empty-state-title">Select a Pooja</p>
              <p>Choose a pooja above to view or manage assigned temples.</p>
            </div>
          ) : pagedItems.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Assigned Temples Found</p>
              <p>Click Assign Pooja Temple to assign temples to this pooja.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Temple Name</th>
                  <th>Deity &amp; Location</th>
                  <th>Description</th>
                  <th>Price</th>
                  <th>Pooja Date</th>
                </tr>
              </thead>
              <tbody>
                {pagedItems.map((item, idx) => (
                  <tr key={item.id || `${item.templeid}-${idx}`}>
                    <td className="table-sno-col">{startIndex + idx + 1}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-circle-btn is-view"
                          onClick={() => onViewAssignPoojaTemple(item)}
                          title="View assigned temple details"
                          aria-label={`View ${item.templename}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => onEditAssignPoojaTemple(item)}
                          title="Edit assigned temple"
                          aria-label={`Edit ${item.templename}`}
                        >
                          <EditIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn is-danger"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete "${item.templename}"?`
                              )
                            ) {
                              onDeleteAssignPoojaTemple(
                                item.id,
                                item.templename
                              );
                            }
                          }}
                          title="Delete assigned temple"
                          aria-label={`Delete ${item.templename}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="table-primary-cell">{item.templename}</div>
                      {poojaNameMap.get(String(item.poojaid)) && (
                        <div className="table-sub-text">
                          {poojaNameMap.get(String(item.poojaid))}
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{item.diety || '—'}</div>
                      <div className="table-sub-text">{item.location || '—'}</div>
                    </td>
                    <td>
                      <div className="table-cell-clamp">
                        {item.description || '—'}
                      </div>
                    </td>
                    <td className="price-tag">
                      {item.price ? `₹${item.price}` : '—'}
                    </td>
                    <td>
                      {item.poojadate ? (
                        <span className="status-pill-outline is-amber">
                          {item.poojadate}
                        </span>
                      ) : (
                        '—'
                      )}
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
