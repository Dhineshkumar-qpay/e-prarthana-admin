import { useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';

export function PoojaCategoryFormPage({ initialCategory, onSave, onCancel, onNotify }) {
  const isEditing = Boolean(initialCategory);

  const [formData, setFormData] = useState(() => ({
    name: initialCategory?.name || '',
    status: initialCategory?.status || 'Active',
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
    if (!formData.name.trim()) {
      setErrors({ name: 'Main category name is required.' });
      if (onNotify) onNotify('Please enter a main category name.', 'error');
      return;
    }

    onSave({
      ...formData,
      id: initialCategory?.id || null,
      name: formData.name.trim(),
    });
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
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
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
                name="name"
                type="text"
                className={`form-input ${errors.name ? 'has-error' : ''}`}
                placeholder="e.g., Archana"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && <span className="form-error-text">{errors.name}</span>}
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Main Category' : 'Save Main Category'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
