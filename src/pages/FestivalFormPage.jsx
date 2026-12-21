import { useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { FESTIVAL_DAYS } from '../data/initialData';

function getDayFromDate(dateStr) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return '';
  return FESTIVAL_DAYS[dt.getDay()] || '';
}

export function FestivalFormPage({ initialFestival, onSave, onCancel, onNotify }) {
  const isEditing = Boolean(initialFestival);

  const [formData, setFormData] = useState(() => ({
    festivalname: initialFestival?.festivalname || '',
    description: initialFestival?.description || '',
    festivaldate: initialFestival?.festivaldate || '',
    year:
      initialFestival?.year ||
      (initialFestival?.festivaldate ? initialFestival.festivaldate.slice(0, 4) : ''),
    festivalday: initialFestival?.festivalday || '',
  }));
  const [errors, setErrors] = useState({});

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'festivaldate') {
        if (value.length >= 4 && !prev.year) {
          next.year = value.slice(0, 4);
        }
        const computedDay = getDayFromDate(value);
        if (computedDay && !prev.festivalday) {
          next.festivalday = computedDay;
        }
      }
      return next;
    });

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (name === 'festivaldate') {
      setErrors((prev) => ({
        ...prev,
        year: prev.year ? '' : prev.year,
        festivalday: prev.festivalday ? '' : prev.festivalday,
      }));
    }
  };

  const handleFestivalDayChange = (nextDay) => {
    setFormData((prev) => ({ ...prev, festivalday: nextDay }));
    if (errors.festivalday) {
      setErrors((prev) => ({ ...prev, festivalday: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.festivalname.trim()) {
      nextErrors.festivalname = 'Festival Name is required.';
    }
    if (!formData.festivaldate.trim()) {
      nextErrors.festivaldate = 'Festival Date is required.';
    }
    if (!/^\d{4}$/.test(formData.year.toString().trim())) {
      nextErrors.year = 'Enter a valid 4-digit year (e.g., 2026).';
    }
    if (!formData.festivalday.trim()) {
      nextErrors.festivalday = 'Festival Day is required.';
    }
    if (!formData.description.trim()) {
      nextErrors.description = 'Description is required.';
    }
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required festival fields.', 'error');
      return;
    }

    onSave({
      id: initialFestival?.id || null,
      festivalname: formData.festivalname.trim(),
      description: formData.description.trim(),
      festivaldate: formData.festivaldate.trim(),
      year: formData.year.toString().trim(),
      festivalday: formData.festivalday.trim(),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Festival' : 'Add New Festival'}
          </h2>
          <p className="form-page-sub">Festivals Registry &bull; Official Festival Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Festival Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Festival Details' : 'New Festival Registration'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="festival-name">
                  Festival Name <span className="form-required">*</span>
                </label>
                <input
                  id="festival-name"
                  name="festivalname"
                  type="text"
                  className={`form-input ${errors.festivalname ? 'has-error' : ''}`}
                  placeholder="e.g., Thai Pongal"
                  value={formData.festivalname}
                  onChange={handleFieldChange}
                />
                {errors.festivalname && (
                  <span className="form-error-text">{errors.festivalname}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="festival-date">
                  Festival Date <span className="form-required">*</span>
                </label>
                <input
                  id="festival-date"
                  name="festivaldate"
                  type="date"
                  className={`form-input ${errors.festivaldate ? 'has-error' : ''}`}
                  value={formData.festivaldate}
                  onChange={handleFieldChange}
                />
                {errors.festivaldate && (
                  <span className="form-error-text">{errors.festivaldate}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="festival-year">
                  Year <span className="form-required">*</span>
                </label>
                <input
                  id="festival-year"
                  name="year"
                  type="number"
                  min="1900"
                  max="2100"
                  className={`form-input ${errors.year ? 'has-error' : ''}`}
                  placeholder="e.g., 2026"
                  value={formData.year}
                  onChange={handleFieldChange}
                />
                {errors.year && <span className="form-error-text">{errors.year}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="festival-day">
                  Festival Day <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="festival-day"
                  value={formData.festivalday}
                  options={FESTIVAL_DAYS}
                  onChange={handleFestivalDayChange}
                  placeholder="Select or search festival day"
                  searchPlaceholder="Search or type day..."
                  hasError={Boolean(errors.festivalday)}
                  allowClear
                  allowCustom
                  ariaLabel="Festival Day"
                />
                {errors.festivalday && (
                  <span className="form-error-text">{errors.festivalday}</span>
                )}
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="festival-description">
                  Description <span className="form-required">*</span>
                </label>
                <textarea
                  id="festival-description"
                  name="description"
                  rows="3"
                  className={`form-textarea ${errors.description ? 'has-error' : ''}`}
                  placeholder="Enter festival significance and ritual description"
                  value={formData.description}
                  onChange={handleFieldChange}
                />
                {errors.description && (
                  <span className="form-error-text">{errors.description}</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Festival' : 'Save Festival'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
