import { useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { CategoryModel } from '../models/CategoryModel';

export function PoojaCategoryFormPage({
  initialCategory,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialCategory);

  const [categoryname, setCategoryname] = useState(
    () => initialCategory?.categoryname || initialCategory?.name || ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setCategoryname(e.target.value);
    if (errors.categoryname) {
      setErrors({});
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const trimmed = categoryname.trim();
    if (!trimmed) {
      setErrors({ categoryname: 'Main category name is required.' });
      if (onNotify) onNotify('Please enter a main category name.', 'error');
      return;
    }

    const categoryModel = new CategoryModel({
      id: initialCategory?.id ?? null,
      categoryname: trimmed,
    });

    setIsSaving(true);
    try {
      await onSave(categoryModel);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Main Category' : 'Add Main Category'}
          </h2>
          <p className="form-page-sub">Pooja Categories &bull; Main Category Entry Form</p>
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

      <section className="panel-card" aria-label="Main Category Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Main Category' : 'New Main Category'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="cat-name">
                Main Category Name <span className="form-required">*</span>
              </label>
              <input
                id="cat-name"
                name="categoryname"
                type="text"
                className={`form-input ${errors.categoryname ? 'has-error' : ''}`}
                placeholder="e.g., POOJA PACKAGE"
                value={categoryname}
                onChange={handleChange}
              />
              {errors.categoryname && (
                <span className="form-error-text">{errors.categoryname}</span>
              )}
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
                    ? 'Update Main Category'
                    : 'Save Main Category'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
