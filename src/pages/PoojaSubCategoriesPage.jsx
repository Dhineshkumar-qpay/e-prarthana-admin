import { useState } from 'react';
import { EditIcon, EyeIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TableToolbar } from '../components/TableToolbar';

export function PoojaSubCategoriesPage({
  categories,
  subCategories,
  globalSearch,
  defaultPageSize = 10,
  onAddSubCategory,
  onViewSubCategory,
  onEditSubCategory,
  onDeleteSubCategory,
}) {
  const [mainCategoryFilter, setMainCategoryFilter] = useState('');
  const [tableSearch, setTableSearch] = useState('');
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [currentPage, setCurrentPage] = useState(1);
  const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));

  const getMainCategoryName = (mainCategoryId) =>
    categoryNameMap.get(mainCategoryId) || 'Unassigned';

  const filteredSubCategories = subCategories.filter((item) => {
    if (mainCategoryFilter && item.mainCategoryId !== mainCategoryFilter) return false;

    const mainName = getMainCategoryName(item.mainCategoryId).toLowerCase();
    const itemName = item.name.toLowerCase();
    const qGlobal = (globalSearch || '').trim().toLowerCase();
    const qTable = tableSearch.trim().toLowerCase();

    if (qGlobal && !itemName.includes(qGlobal) && !mainName.includes(qGlobal)) return false;
    if (qTable && !itemName.includes(qTable) && !mainName.includes(qTable)) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredSubCategories.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedSubCategories = filteredSubCategories.slice(startIndex, startIndex + pageSize);

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">
              Showing {filteredSubCategories.length} Sub Categories
            </div>
            <div className="filter-summary-sub">Main Category &amp; Sub Category Directory</div>
          </div>
        </div>

        <div className="filter-bar-right">
          <SearchableSelect
            variant="toolbar"
            value={mainCategoryFilter}
            options={[
              { value: '', label: 'All Main Categories' },
              ...categories.map((cat) => ({ value: cat.id, label: cat.name })),
            ]}
            onChange={(nextId) => {
              setMainCategoryFilter(nextId);
              setCurrentPage(1);
            }}
            placeholder="All Main Categories"
            searchPlaceholder="Search main category..."
            ariaLabel="Filter by main category"
          />

          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddSubCategory}
          >
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add Sub Category</span>
          </button>
        </div>
      </div>

      <section className="table-card-surface" aria-label="Pooja Sub Categories List">
        <TableToolbar
          searchValue={tableSearch}
          onSearchChange={(val) => {
            setTableSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search sub categories..."
          pageSize={pageSize}
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setCurrentPage(1);
          }}
        />
        <div className="table-scroll">
          {pagedSubCategories.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-title">No Sub Categories Found</p>
              <p>Try clearing your filters or click Add Sub Category.</p>
            </div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th className="table-sno-col">S.No</th>
                  <th>Actions</th>
                  <th>Main Category Name</th>
                  <th>Sub Category Name</th>
                </tr>
              </thead>
              <tbody>
                {pagedSubCategories.map((item, idx) => (
                  <tr key={item.id}>
                    <td className="table-sno-col">{startIndex + idx + 1}</td>
                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-circle-btn is-view"
                          onClick={() => onViewSubCategory(item)}
                          title="View sub category"
                          aria-label={`View ${item.name}`}
                        >
                          <EyeIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn"
                          onClick={() => onEditSubCategory(item)}
                          title="Edit sub category"
                          aria-label={`Edit ${item.name}`}
                        >
                          <EditIcon className="icon-circle-svg" />
                        </button>
                        <button
                          type="button"
                          className="icon-circle-btn is-danger"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Are you sure you want to delete sub category "${item.name}"?`
                              )
                            ) {
                              onDeleteSubCategory(item.id, item.name);
                            }
                          }}
                          title="Delete sub category"
                          aria-label={`Delete ${item.name}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </td>
                    <td>{getMainCategoryName(item.mainCategoryId)}</td>
                    <td>
                      <div className="table-primary-cell">{item.name}</div>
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
          Showing {pagedSubCategories.length} from {filteredSubCategories.length} data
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
