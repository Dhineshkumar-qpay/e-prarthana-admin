import { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';

const createEmptyDailyTemple = () => ({
  temple: '',
  price: '',
});

export function DailyPoojaFormPage({
  initialDailyPooja,
  temples,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialDailyPooja);

  const [formData, setFormData] = useState(() => ({
    date: initialDailyPooja?.date || '',
    temple:
      Array.isArray(initialDailyPooja?.temple) && initialDailyPooja.temple.length > 0
        ? initialDailyPooja.temple.map((entry) => ({
            temple: entry.temple || '',
            price: entry.price || '',
          }))
        : [createEmptyDailyTemple()],
  }));
  const [errors, setErrors] = useState({});

  const handleDateChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, date: value }));
    if (errors.date) {
      setErrors((prev) => ({ ...prev, date: '' }));
    }
  };

  const handleTempleRowChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      temple: prev.temple.map((entry, idx) => {
        if (idx !== index) return entry;
        const updated = { ...entry, [field]: value };
        if (field === 'temple' && value && !entry.price.toString().trim()) {
          const matched = temples.find(
            (t) => t.templeName.toLowerCase() === value.toLowerCase()
          );
          if (matched?.price) {
            updated.price = matched.price;
          }
        }
        return updated;
      }),
    }));

    setErrors((prev) => ({
      ...prev,
      [`temple_${index}_${field}`]: '',
      ...(field === 'temple' ? { [`temple_${index}_price`]: '' } : {}),
    }));
  };

  const handleAddTempleRow = () => {
    setFormData((prev) => ({
      ...prev,
      temple: [...prev.temple, createEmptyDailyTemple()],
    }));
  };

  const handleRemoveTempleRow = (index) => {
    setFormData((prev) => {
      if (prev.temple.length <= 1) return prev;
      return {
        ...prev,
        temple: prev.temple.filter((_, idx) => idx !== index),
      };
    });
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.date.trim()) {
      nextErrors.date = 'Date is required.';
    }
    formData.temple.forEach((entry, idx) => {
      if (!entry.temple.trim()) {
        nextErrors[`temple_${idx}_temple`] = 'Temple is required.';
      }
      if (!entry.price.toString().trim() || Number(entry.price) <= 0) {
        nextErrors[`temple_${idx}_price`] = 'Enter a valid Price.';
      }
    });
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required daily pooja fields.', 'error');
      return;
    }

    onSave({
      id: initialDailyPooja?.id || null,
      date: formData.date.trim(),
      temple: formData.temple.map((entry) => ({
        temple: entry.temple.trim(),
        price: entry.price.toString().trim(),
      })),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Daily Pooja' : 'Add New Daily Pooja'}
          </h2>
          <p className="form-page-sub">Poojas &bull; Daily Pooja List Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Daily Pooja Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Daily Pooja Schedule' : 'New Daily Pooja Registration'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="daily-pooja-date">
                  Date <span className="form-required">*</span>
                </label>
                <input
                  id="daily-pooja-date"
                  name="date"
                  type="date"
                  className={`form-input ${errors.date ? 'has-error' : ''}`}
                  value={formData.date}
                  onChange={handleDateChange}
                />
                {errors.date && <span className="form-error-text">{errors.date}</span>}
              </div>
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">
                  Temples ({formData.temple.length})
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleAddTempleRow}
                >
                  <PlusIcon className="icon-circle-svg" />
                  <span>Add Temple</span>
                </button>
              </div>

              {formData.temple.map((entry, idx) => (
                <div key={`daily-temple-row-${idx}`} className="daily-temple-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor={`daily-temple-${idx}`}>
                      Temple <span className="form-required">*</span>
                    </label>
                    <SearchableSelect
                      id={`daily-temple-${idx}`}
                      value={entry.temple}
                      options={temples.map((t) => t.templeName)}
                      onChange={(nextVal) => handleTempleRowChange(idx, 'temple', nextVal)}
                      placeholder="Select or search temple"
                      searchPlaceholder="Search or type temple name..."
                      hasError={Boolean(errors[`temple_${idx}_temple`])}
                      allowClear
                      allowCustom
                      ariaLabel="Temple"
                    />
                    {errors[`temple_${idx}_temple`] && (
                      <span className="form-error-text">
                        {errors[`temple_${idx}_temple`]}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`daily-price-${idx}`}>
                      Price (&#8377;) <span className="form-required">*</span>
                    </label>
                    <input
                      id={`daily-price-${idx}`}
                      type="number"
                      min="1"
                      className={`form-input ${
                        errors[`temple_${idx}_price`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., 750"
                      value={entry.price}
                      onChange={(e) => handleTempleRowChange(idx, 'price', e.target.value)}
                    />
                    {errors[`temple_${idx}_price`] && (
                      <span className="form-error-text">
                        {errors[`temple_${idx}_price`]}
                      </span>
                    )}
                  </div>

                  <div className="event-temple-remove-wrap">
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveTempleRow(idx)}
                      disabled={formData.temple.length <= 1}
                      title="Remove temple"
                      aria-label={`Remove temple row ${idx + 1}`}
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
                {isEditing ? 'Update Daily Pooja' : 'Save Daily Pooja'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
