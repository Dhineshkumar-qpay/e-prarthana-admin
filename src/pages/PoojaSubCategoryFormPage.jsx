import { useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';

export function PoojaSubCategoryFormPage({
  categories,
  initialSubCategory,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialSubCategory);

  const [formData, setFormData] = useState(() => ({
    mainCategoryId: initialSubCategory?.mainCategoryId || '',
    name: initialSubCategory?.name || '',
    status: initialSubCategory?.status || 'Active',
  }));
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!formData.mainCategoryId) nextErrors.mainCategoryId = 'Select a main category.';
    if (!formData.name.trim()) nextErrors.name = 'Sub category name is required.';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (onNotify) onNotify('Please complete all required sub category fields.', 'error');
      return;
    }

    onSave({
      ...formData,
      id: initialSubCategory?.id || null,
      name: formData.name.trim(),
    });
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
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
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
                  value={formData.mainCategoryId}
                  options={categories.map((cat) => ({ value: cat.id, label: cat.name }))}
                  onChange={(nextId) => {
                    setFormData((prev) => ({ ...prev, mainCategoryId: nextId }));
                    if (errors.mainCategoryId) {
                      setErrors((prev) => ({ ...prev, mainCategoryId: '' }));
                    }
                  }}
                  placeholder="Select Main Category"
                  searchPlaceholder="Search main category..."
                  hasError={Boolean(errors.mainCategoryId)}
                  allowClear
                  ariaLabel="Select Main Category"
                />
                {errors.mainCategoryId && (
                  <span className="form-error-text">{errors.mainCategoryId}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="subcat-name">
                  Sub Category Name <span className="form-required">*</span>
                </label>
                <input
                  id="subcat-name"
                  name="name"
                  type="text"
                  className={`form-input ${errors.name ? 'has-error' : ''}`}
                  placeholder="e.g., Sahasranama Archana"
                  value={formData.name}
                  onChange={handleChange}
                />
                {errors.name && <span className="form-error-text">{errors.name}</span>}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Sub Category' : 'Save Sub Category'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
