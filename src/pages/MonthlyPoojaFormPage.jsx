import { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';

const createEmptyKovilEntry = () => ({
  templename: '',
  deity: '',
  price: '',
  poojadate: '',
});

export function MonthlyPoojaFormPage({
  initialMonthlyPooja,
  temples,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialMonthlyPooja);

  const [formData, setFormData] = useState(() => ({
    poojaname: initialMonthlyPooja?.poojaname || '',
    description: initialMonthlyPooja?.description || '',
    kovil:
      Array.isArray(initialMonthlyPooja?.kovil) && initialMonthlyPooja.kovil.length > 0
        ? initialMonthlyPooja.kovil.map((entry) => ({
            templename: entry.templename || '',
            deity: entry.deity || entry.diety || '',
            price: entry.price || '',
            poojadate: entry.poojadate || '',
          }))
        : [createEmptyKovilEntry()],
  }));
  const [errors, setErrors] = useState({});

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleKovilChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      kovil: prev.kovil.map((entry, idx) => {
        if (idx !== index) return entry;
        const updated = { ...entry, [field]: value };
        if (field === 'templename' && value) {
          const matched = temples.find(
            (t) => t.templeName.toLowerCase() === value.toLowerCase()
          );
          if (matched) {
            if (!entry.deity.trim() && matched.mainDeity) {
              updated.deity = matched.mainDeity;
            }
            if (!entry.price.toString().trim() && matched.price) {
              updated.price = matched.price;
            }
          }
        }
        return updated;
      }),
    }));

    setErrors((prev) => ({
      ...prev,
      [`kovil_${index}_${field}`]: '',
      ...(field === 'templename'
        ? {
            [`kovil_${index}_deity`]: '',
            [`kovil_${index}_price`]: '',
          }
        : {}),
    }));
  };

  const handleAddKovilRow = () => {
    setFormData((prev) => ({
      ...prev,
      kovil: [...prev.kovil, createEmptyKovilEntry()],
    }));
  };

  const handleRemoveKovilRow = (index) => {
    setFormData((prev) => {
      if (prev.kovil.length <= 1) return prev;
      return {
        ...prev,
        kovil: prev.kovil.filter((_, idx) => idx !== index),
      };
    });
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.poojaname.trim()) {
      nextErrors.poojaname = 'Pooja Name is required.';
    }
    if (!formData.description.trim()) {
      nextErrors.description = 'Description is required.';
    }

    formData.kovil.forEach((entry, idx) => {
      if (!entry.templename.trim()) {
        nextErrors[`kovil_${idx}_templename`] = 'Temple Name is required.';
      }
      if (!entry.deity.trim()) {
        nextErrors[`kovil_${idx}_deity`] = 'Deity is required.';
      }
      if (!entry.price.toString().trim() || Number(entry.price) <= 0) {
        nextErrors[`kovil_${idx}_price`] = 'Enter a valid Price.';
      }
      if (!entry.poojadate.trim()) {
        nextErrors[`kovil_${idx}_poojadate`] = 'Pooja Date is required.';
      }
    });

    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required monthly pooja fields.', 'error');
      return;
    }

    onSave({
      id: initialMonthlyPooja?.id || null,
      poojaname: formData.poojaname.trim(),
      description: formData.description.trim(),
      kovil: formData.kovil.map((entry) => ({
        templename: entry.templename.trim(),
        deity: entry.deity.trim(),
        price: entry.price.toString().trim(),
        poojadate: entry.poojadate.trim(),
      })),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Monthly Pooja' : 'Add New Monthly Pooja'}
          </h2>
          <p className="form-page-sub">Poojas &bull; Monthly Pooja Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Monthly Pooja Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Monthly Pooja Details' : 'New Monthly Pooja Registration'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="monthly-pooja-name">
                Pooja Name <span className="form-required">*</span>
              </label>
              <input
                id="monthly-pooja-name"
                name="poojaname"
                type="text"
                className={`form-input ${errors.poojaname ? 'has-error' : ''}`}
                placeholder="e.g., Pradosham Monthly Abhishekam"
                value={formData.poojaname}
                onChange={handleFieldChange}
              />
              {errors.poojaname && (
                <span className="form-error-text">{errors.poojaname}</span>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="monthly-pooja-desc">
                Description <span className="form-required">*</span>
              </label>
              <textarea
                id="monthly-pooja-desc"
                name="description"
                rows="3"
                className={`form-textarea ${errors.description ? 'has-error' : ''}`}
                placeholder="Enter monthly pooja significance and sankalpam details"
                value={formData.description}
                onChange={handleFieldChange}
              />
              {errors.description && (
                <span className="form-error-text">{errors.description}</span>
              )}
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">
                  Kovil List ({formData.kovil.length})
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleAddKovilRow}
                >
                  <PlusIcon className="icon-circle-svg" />
                  <span>Add Kovil</span>
                </button>
              </div>

              {formData.kovil.map((entry, idx) => (
                <div key={`kovil-row-${idx}`} className="package-temple-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor={`kovil-temple-${idx}`}>
                      Temple Name <span className="form-required">*</span>
                    </label>
                    <SearchableSelect
                      id={`kovil-temple-${idx}`}
                      value={entry.templename}
                      options={temples.map((t) => t.templeName)}
                      onChange={(nextVal) =>
                        handleKovilChange(idx, 'templename', nextVal)
                      }
                      placeholder="Select or search temple"
                      searchPlaceholder="Search or type temple name..."
                      hasError={Boolean(errors[`kovil_${idx}_templename`])}
                      allowClear
                      allowCustom
                      ariaLabel="Temple Name"
                    />
                    {errors[`kovil_${idx}_templename`] && (
                      <span className="form-error-text">
                        {errors[`kovil_${idx}_templename`]}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`kovil-deity-${idx}`}>
                      Deity <span className="form-required">*</span>
                    </label>
                    <input
                      id={`kovil-deity-${idx}`}
                      type="text"
                      className={`form-input ${
                        errors[`kovil_${idx}_deity`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., Lord Shiva"
                      value={entry.deity}
                      onChange={(e) => handleKovilChange(idx, 'deity', e.target.value)}
                    />
                    {errors[`kovil_${idx}_deity`] && (
                      <span className="form-error-text">
                        {errors[`kovil_${idx}_deity`]}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`kovil-price-${idx}`}>
                      Price (&#8377;) <span className="form-required">*</span>
                    </label>
                    <input
                      id={`kovil-price-${idx}`}
                      type="number"
                      min="1"
                      className={`form-input ${
                        errors[`kovil_${idx}_price`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., 1500"
                      value={entry.price}
                      onChange={(e) => handleKovilChange(idx, 'price', e.target.value)}
                    />
                    {errors[`kovil_${idx}_price`] && (
                      <span className="form-error-text">
                        {errors[`kovil_${idx}_price`]}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`kovil-date-${idx}`}>
                      Pooja Date <span className="form-required">*</span>
                    </label>
                    <input
                      id={`kovil-date-${idx}`}
                      type="date"
                      className={`form-input ${
                        errors[`kovil_${idx}_poojadate`] ? 'has-error' : ''
                      }`}
                      value={entry.poojadate}
                      onChange={(e) => handleKovilChange(idx, 'poojadate', e.target.value)}
                    />
                    {errors[`kovil_${idx}_poojadate`] && (
                      <span className="form-error-text">
                        {errors[`kovil_${idx}_poojadate`]}
                      </span>
                    )}
                  </div>

                  <div className="event-temple-remove-wrap">
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveKovilRow(idx)}
                      disabled={formData.kovil.length <= 1}
                      title="Remove kovil"
                      aria-label={`Remove kovil row ${idx + 1}`}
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
                {isEditing ? 'Update Monthly Pooja' : 'Save Monthly Pooja'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
