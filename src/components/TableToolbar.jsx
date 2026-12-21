import { SearchIcon } from './Icons';
import { SearchableSelect } from './SearchableSelect';

const PAGE_SIZE_OPTIONS = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '25', label: '25' },
  { value: '50', label: '50' },
];

export function TableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search table...',
  pageSize,
  onPageSizeChange,
}) {
  return (
    <div className="table-toolbar">
      <div className="table-toolbar-left">
        <span className="table-toolbar-label">Show</span>
        <SearchableSelect
          variant="toolbar"
          compact
          value={String(pageSize)}
          options={PAGE_SIZE_OPTIONS}
          onChange={(nextVal) => onPageSizeChange(Number(nextVal) || 10)}
          placeholder="10"
          searchPlaceholder="Rows..."
          ariaLabel="Rows per page"
        />
        <span className="table-toolbar-label">entries</span>
      </div>

      <div className="table-search-wrap">
        <SearchIcon className="table-search-icon" />
        <input
          type="text"
          className="table-search-input"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label={searchPlaceholder}
        />
        {searchValue && (
          <button
            type="button"
            className="table-search-clear"
            onClick={() => onSearchChange('')}
            aria-label="Clear table search"
          >
            &times;
          </button>
        )}
      </div>
    </div>
  );
}
