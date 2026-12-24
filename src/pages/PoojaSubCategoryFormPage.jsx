import { useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { SubCategoryModel } from '../models/CategoryModel';

export function PoojaSubCategoryFormPage({
  categories,
  initialSubCategory,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialSubCategory);

  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState(() => ({
    categoryid:
      initialSubCategory?.categoryid !== undefined &&
      initialSubCategory?.categoryid !== null
        ? String(initialSubCategory.categoryid)
        : initialSubCategory?.mainCategoryId
          ? String(initialSubCategory.mainCategoryId)
          : '',
    subcategoryname:
      initialSubCategory?.subcategoryname || initialSubCategory?.name || '',
  }));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const nextErrors = {};
    if (!formData.categoryid) {
      nextErrors.categoryid = 'Select a main category.';
    }
    if (!formData.subcategoryname.trim()) {
      nextErrors.subcategoryname = 'Sub category name is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (onNotify) {
        onNotify('Please complete all required sub category fields.', 'error');
      }
      return;
    }

    const subCategoryModel = new SubCategoryModel({
      id: initialSubCategory?.id ?? null,
      categoryid: Number(formData.categoryid) || formData.categoryid,
      subcategoryname: formData.subcategoryname.trim(),
    });

    setIsSaving(true);
    try {
      await onSave(subCategoryModel);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Sub Category' : 'Add Sub Category'}
          </h2>
          <p className="form-page-sub">Pooja Categories &bull; Sub Category Entry Form</p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onCancel}
          disabled={isSaving}
        >
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Sub Category Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Sub Category' : 'New Sub Category'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="subcat-main-category">
                  Main Category Name <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="subcat-main-category"
                  value={formData.categoryid}
                  options={categories.map((cat) => ({
                    value: String(cat.id),
                    label: cat.categoryname || cat.name,
                  }))}
                  onChange={(nextId) => {
                    setFormData((prev) => ({ ...prev, categoryid: nextId }));
                    if (errors.categoryid) {
                      setErrors((prev) => ({ ...prev, categoryid: '' }));
                    }
                  }}
                  placeholder="Select Main Category"
                  searchPlaceholder="Search main category..."
                  hasError={Boolean(errors.categoryid)}
                  allowClear
                  ariaLabel="Select Main Category"
                />
                {errors.categoryid && (
                  <span className="form-error-text">{errors.categoryid}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="subcat-name">
                  Sub Category Name <span className="form-required">*</span>
                </label>
                <input
                  id="subcat-name"
                  name="subcategoryname"
                  type="text"
                  className={`form-input ${errors.subcategoryname ? 'has-error' : ''}`}
                  placeholder="e.g., Famous Temples"
                  value={formData.subcategoryname}
                  onChange={handleChange}
                />
                {errors.subcategoryname && (
                  <span className="form-error-text">{errors.subcategoryname}</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={onCancel}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSaving}>
                {isSaving
                  ? isEditing
                    ? 'Updating...'
                    : 'Saving...'
                  : isEditing
                    ? 'Update Sub Category'
                    : 'Save Sub Category'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
