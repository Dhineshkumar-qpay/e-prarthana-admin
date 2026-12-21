import { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';

const createEmptyStar = () => ({
  starname: '',
});

export function RaasiFormPage({ initialRaasi, onSave, onCancel, onNotify }) {
  const isEditing = Boolean(initialRaasi);

  const [formData, setFormData] = useState(() => ({
    raasiname: initialRaasi?.raasiname || '',
    stars:
      Array.isArray(initialRaasi?.stars) && initialRaasi.stars.length > 0
        ? initialRaasi.stars.map((entry) => ({
            starid: entry.starid || '',
            starname: entry.starname || '',
          }))
        : [createEmptyStar()],
  }));
  const [errors, setErrors] = useState({});

  const handleRaasiNameChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, raasiname: value }));
    if (errors.raasiname) {
      setErrors((prev) => ({ ...prev, raasiname: '' }));
    }
  };

  const handleStarChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      stars: prev.stars.map((entry, idx) =>
        idx === index ? { ...entry, [field]: value } : entry
      ),
    }));
    const errorKey = `star_${index}_${field}`;
    if (errors[errorKey]) {
      setErrors((prev) => ({ ...prev, [errorKey]: '' }));
    }
  };

  const handleAddStarRow = () => {
    setFormData((prev) => ({
      ...prev,
      stars: [...prev.stars, createEmptyStar()],
    }));
  };

  const handleRemoveStarRow = (index) => {
    setFormData((prev) => {
      if (prev.stars.length <= 1) return prev;
      return {
        ...prev,
        stars: prev.stars.filter((_, idx) => idx !== index),
      };
    });
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.raasiname.trim()) {
      nextErrors.raasiname = 'Raasi Name is required.';
    }
    formData.stars.forEach((entry, idx) => {
      if (!entry.starname.trim()) {
        nextErrors[`star_${idx}_starname`] = 'Star Name is required.';
      }
    });
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required raasi fields.', 'error');
      return;
    }

    const baseTime = Date.now();
    onSave({
      id: initialRaasi?.id || null,
      raasiname: formData.raasiname.trim(),
      stars: formData.stars.map((entry, idx) => ({
        starid: entry.starid ? entry.starid.toString().trim() : `star-${baseTime}-${idx + 1}`,
        starname: entry.starname.trim(),
      })),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Raasi' : 'Add New Raasi'}
          </h2>
          <p className="form-page-sub">Raasi Registry &bull; Official Raasi &amp; Star Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Raasi Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Raasi Details' : 'New Raasi Registration'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="raasi-name">
                Raasi Name <span className="form-required">*</span>
              </label>
              <input
                id="raasi-name"
                name="raasiname"
                type="text"
                className={`form-input ${errors.raasiname ? 'has-error' : ''}`}
                placeholder="e.g., Mesha (Aries)"
                value={formData.raasiname}
                onChange={handleRaasiNameChange}
              />
              {errors.raasiname && (
                <span className="form-error-text">{errors.raasiname}</span>
              )}
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">
                  Raasi Stars ({formData.stars.length})
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleAddStarRow}
                >
                  <PlusIcon className="icon-circle-svg" />
                  <span>Add Star</span>
                </button>
              </div>

              {formData.stars.map((entry, idx) => (
                <div key={`star-row-${idx}`} className="raasi-star-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor={`raasi-starname-${idx}`}>
                      Star Name <span className="form-required">*</span>
                    </label>
                    <input
                      id={`raasi-starname-${idx}`}
                      type="text"
                      className={`form-input ${
                        errors[`star_${idx}_starname`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., Ashwini"
                      value={entry.starname}
                      onChange={(e) => handleStarChange(idx, 'starname', e.target.value)}
                    />
                    {errors[`star_${idx}_starname`] && (
                      <span className="form-error-text">
                        {errors[`star_${idx}_starname`]}
                      </span>
                    )}
                  </div>

                  <div className="event-temple-remove-wrap">
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveStarRow(idx)}
                      disabled={formData.stars.length <= 1}
                      title="Remove star"
                      aria-label={`Remove star row ${idx + 1}`}
                    >
                      <TrashIcon className="icon-circle-svg" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Raasi' : 'Save Raasi'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
