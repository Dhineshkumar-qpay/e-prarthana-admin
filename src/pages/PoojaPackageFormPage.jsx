import { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';

const createEmptyPackageTemple = () => ({
  templename: '',
  swamypower: '',
  diet: '',
  location: '',
});

export function PoojaPackageFormPage({
  initialPackage,
  temples,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialPackage);

  const [formData, setFormData] = useState(() => ({
    packagename: initialPackage?.packagename || '',
    description: initialPackage?.description || '',
    packagecost: initialPackage?.packagecost || '',
    specifications: initialPackage?.specifications || '',
    temples:
      Array.isArray(initialPackage?.temples) && initialPackage.temples.length > 0
        ? initialPackage.temples.map((entry) => ({
            templename: entry.templename || '',
            swamypower: entry.swamypower || '',
            diet: entry.diet || '',
            location: entry.location || '',
          }))
        : [createEmptyPackageTemple()],
  }));
  const [errors, setErrors] = useState({});

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleTempleRowChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      temples: prev.temples.map((entry, idx) => {
        if (idx !== index) return entry;
        const updated = { ...entry, [field]: value };
        if (field === 'templename' && value && !entry.location.trim()) {
          const matched = temples.find(
            (t) => t.templeName.toLowerCase() === value.toLowerCase()
          );
          if (matched) {
            updated.location = [matched.city, matched.state].filter(Boolean).join(', ');
          }
        }
        return updated;
      }),
    }));

    const errorKey = `temple_${index}_${field}`;
    if (errors[errorKey]) {
      setErrors((prev) => ({ ...prev, [errorKey]: '' }));
    }
    if (field === 'templename' && errors[`temple_${index}_location`]) {
      setErrors((prev) => ({ ...prev, [`temple_${index}_location`]: '' }));
    }
  };

  const handleAddTempleRow = () => {
    setFormData((prev) => ({
      ...prev,
      temples: [...prev.temples, createEmptyPackageTemple()],
    }));
  };

  const handleRemoveTempleRow = (index) => {
    setFormData((prev) => {
      if (prev.temples.length <= 1) return prev;
      return {
        ...prev,
        temples: prev.temples.filter((_, idx) => idx !== index),
      };
    });
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.packagename.trim()) {
      nextErrors.packagename = 'Package Name is required.';
    }
    if (
      !formData.packagecost.toString().trim() ||
      Number(formData.packagecost) <= 0
    ) {
      nextErrors.packagecost = 'Enter a valid Package Cost.';
    }
    if (!formData.specifications.trim()) {
      nextErrors.specifications = 'Specifications are required.';
    }
    if (!formData.description.trim()) {
      nextErrors.description = 'Description is required.';
    }

    formData.temples.forEach((entry, idx) => {
      if (!entry.templename.trim()) {
        nextErrors[`temple_${idx}_templename`] = 'Temple Name is required.';
      }
      if (!entry.swamypower.trim()) {
        nextErrors[`temple_${idx}_swamypower`] = 'Swamy Power is required.';
      }
      if (!entry.diet.trim()) {
        nextErrors[`temple_${idx}_diet`] = 'Diet is required.';
      }
      if (!entry.location.trim()) {
        nextErrors[`temple_${idx}_location`] = 'Location is required.';
      }
    });

    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required pooja package fields.', 'error');
      return;
    }

    onSave({
      id: initialPackage?.id || null,
      packagename: formData.packagename.trim(),
      description: formData.description.trim(),
      packagecost: formData.packagecost.toString().trim(),
      specifications: formData.specifications.trim(),
      temples: formData.temples.map((entry) => ({
        templename: entry.templename.trim(),
        swamypower: entry.swamypower.trim(),
        diet: entry.diet.trim(),
        location: entry.location.trim(),
      })),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Pooja Package' : 'Add New Pooja Package'}
          </h2>
          <p className="form-page-sub">Poojas &bull; Pooja Packages Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Pooja Package Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Pooja Package Details' : 'New Pooja Package Registration'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="pkg-name">
                  Package Name <span className="form-required">*</span>
                </label>
                <input
                  id="pkg-name"
                  name="packagename"
                  type="text"
                  className={`form-input ${errors.packagename ? 'has-error' : ''}`}
                  placeholder="e.g., Navagraha Dosha Nivarana Package"
                  value={formData.packagename}
                  onChange={handleFieldChange}
                />
                {errors.packagename && (
                  <span className="form-error-text">{errors.packagename}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="pkg-cost">
                  Package Cost (&#8377;) <span className="form-required">*</span>
                </label>
                <input
                  id="pkg-cost"
                  name="packagecost"
                  type="number"
                  min="1"
                  className={`form-input ${errors.packagecost ? 'has-error' : ''}`}
                  placeholder="e.g., 4500"
                  value={formData.packagecost}
                  onChange={handleFieldChange}
                />
                {errors.packagecost && (
                  <span className="form-error-text">{errors.packagecost}</span>
                )}
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="pkg-specs">
                  Specifications <span className="form-required">*</span>
                </label>
                <textarea
                  id="pkg-specs"
                  name="specifications"
                  rows="2"
                  className={`form-textarea ${errors.specifications ? 'has-error' : ''}`}
                  placeholder="e.g., Includes Archana, Abhishekam, Vibhuti & Kumkum Prasadam Courier"
                  value={formData.specifications}
                  onChange={handleFieldChange}
                />
                {errors.specifications && (
                  <span className="form-error-text">{errors.specifications}</span>
                )}
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="pkg-desc">
                  Description <span className="form-required">*</span>
                </label>
                <textarea
                  id="pkg-desc"
                  name="description"
                  rows="3"
                  className={`form-textarea ${errors.description ? 'has-error' : ''}`}
                  placeholder="Enter package overview, benefits, and ritual schedule"
                  value={formData.description}
                  onChange={handleFieldChange}
                />
                {errors.description && (
                  <span className="form-error-text">{errors.description}</span>
                )}
              </div>
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">
                  Package Temples ({formData.temples.length})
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

              {formData.temples.map((entry, idx) => (
                <div key={`pkg-temple-row-${idx}`} className="package-temple-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor={`pkg-templename-${idx}`}>
                      Temple Name <span className="form-required">*</span>
                    </label>
                    <SearchableSelect
                      id={`pkg-templename-${idx}`}
                      value={entry.templename}
                      options={temples.map((t) => t.templeName)}
                      onChange={(nextVal) =>
                        handleTempleRowChange(idx, 'templename', nextVal)
                      }
                      placeholder="Select or search temple"
                      searchPlaceholder="Search or type temple name..."
                      hasError={Boolean(errors[`temple_${idx}_templename`])}
                      allowClear
                      allowCustom
                      ariaLabel="Select Temple Name"
                    />
                    {errors[`temple_${idx}_templename`] && (
                      <span className="form-error-text">
                        {errors[`temple_${idx}_templename`]}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`pkg-swamypower-${idx}`}>
                      Swamy Power <span className="form-required">*</span>
                    </label>
                    <input
                      id={`pkg-swamypower-${idx}`}
                      type="text"
                      className={`form-input ${
                        errors[`temple_${idx}_swamypower`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., Health & Prosperity"
                      value={entry.swamypower}
                      onChange={(e) =>
                        handleTempleRowChange(idx, 'swamypower', e.target.value)
                      }
                    />
                    {errors[`temple_${idx}_swamypower`] && (
                      <span className="form-error-text">
                        {errors[`temple_${idx}_swamypower`]}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`pkg-diet-${idx}`}>
                      Diet <span className="form-required">*</span>
                    </label>
                    <input
                      id={`pkg-diet-${idx}`}
                      type="text"
                      className={`form-input ${
                        errors[`temple_${idx}_diet`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., Sattvic Naivedyam"
                      value={entry.diet}
                      onChange={(e) =>
                        handleTempleRowChange(idx, 'diet', e.target.value)
                      }
                    />
                    {errors[`temple_${idx}_diet`] && (
                      <span className="form-error-text">
                        {errors[`temple_${idx}_diet`]}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`pkg-location-${idx}`}>
                      Location <span className="form-required">*</span>
                    </label>
                    <input
                      id={`pkg-location-${idx}`}
                      type="text"
                      className={`form-input ${
                        errors[`temple_${idx}_location`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., Madurai, Tamil Nadu"
                      value={entry.location}
                      onChange={(e) =>
                        handleTempleRowChange(idx, 'location', e.target.value)
                      }
                    />
                    {errors[`temple_${idx}_location`] && (
                      <span className="form-error-text">
                        {errors[`temple_${idx}_location`]}
                      </span>
                    )}
                  </div>

                  <div className="event-temple-remove-wrap">
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveTempleRow(idx)}
                      disabled={formData.temples.length <= 1}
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
                {isEditing ? 'Update Pooja Package' : 'Save Pooja Package'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
