import { useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';

export function SpecificPoojaFormPage({
  initialSpecificPooja,
  temples,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialSpecificPooja);

  const [formData, setFormData] = useState(() => ({
    specificpoojaname: initialSpecificPooja?.specificpoojaname || '',
    templename: initialSpecificPooja?.templename || '',
    description: initialSpecificPooja?.description || '',
    location: initialSpecificPooja?.location || '',
    price: initialSpecificPooja?.price || '',
  }));
  const [errors, setErrors] = useState({});

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleTempleChange = (nextTemple) => {
    setFormData((prev) => {
      const next = { ...prev, templename: nextTemple };
      if (nextTemple && !prev.location.trim()) {
        const matched = temples.find(
          (t) => t.templeName.toLowerCase() === nextTemple.toLowerCase()
        );
        if (matched) {
          next.location = [matched.location, matched.city, matched.state]
            .filter(Boolean)
            .join(', ');
        }
      }
      return next;
    });

    if (errors.templename) {
      setErrors((prev) => ({ ...prev, templename: '' }));
    }
    if (errors.location) {
      setErrors((prev) => ({ ...prev, location: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.specificpoojaname.trim()) {
      nextErrors.specificpoojaname = 'Specific Pooja Name is required.';
    }
    if (!formData.templename.trim()) {
      nextErrors.templename = 'Temple Name is required.';
    }
    if (!formData.location.trim()) {
      nextErrors.location = 'Location is required.';
    }
    if (!formData.price.toString().trim() || Number(formData.price) <= 0) {
      nextErrors.price = 'Enter a valid Price.';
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
      if (onNotify) onNotify('Please complete all required specific pooja fields.', 'error');
      return;
    }

    onSave({
      id: initialSpecificPooja?.id || null,
      specificpoojaname: formData.specificpoojaname.trim(),
      templename: formData.templename.trim(),
      description: formData.description.trim(),
      location: formData.location.trim(),
      price: formData.price.toString().trim(),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Specific Pooja' : 'Add New Specific Pooja'}
          </h2>
          <p className="form-page-sub">Poojas &bull; Specific Pooja Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Specific Pooja Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Specific Pooja Details' : 'New Specific Pooja Registration'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="specific-pooja-name">
                  Specific Pooja Name <span className="form-required">*</span>
                </label>
                <input
                  id="specific-pooja-name"
                  name="specificpoojaname"
                  type="text"
                  className={`form-input ${errors.specificpoojaname ? 'has-error' : ''}`}
                  placeholder="e.g., Kashi Rudrabhishekam"
                  value={formData.specificpoojaname}
                  onChange={handleFieldChange}
                />
                {errors.specificpoojaname && (
                  <span className="form-error-text">{errors.specificpoojaname}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="specific-pooja-temple">
                  Temple Name <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="specific-pooja-temple"
                  value={formData.templename}
                  options={temples.map((t) => t.templeName)}
                  onChange={handleTempleChange}
                  placeholder="Select or search temple"
                  searchPlaceholder="Search or type temple name..."
                  hasError={Boolean(errors.templename)}
                  allowClear
                  allowCustom
                  ariaLabel="Temple Name"
                />
                {errors.templename && (
                  <span className="form-error-text">{errors.templename}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="specific-pooja-location">
                  Location <span className="form-required">*</span>
                </label>
                <input
                  id="specific-pooja-location"
                  name="location"
                  type="text"
                  className={`form-input ${errors.location ? 'has-error' : ''}`}
                  placeholder="e.g., Lahori Tola, Varanasi, Uttar Pradesh"
                  value={formData.location}
                  onChange={handleFieldChange}
                />
                {errors.location && (
                  <span className="form-error-text">{errors.location}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="specific-pooja-price">
                  Price (&#8377;) <span className="form-required">*</span>
                </label>
                <input
                  id="specific-pooja-price"
                  name="price"
                  type="number"
                  min="1"
                  className={`form-input ${errors.price ? 'has-error' : ''}`}
                  placeholder="e.g., 2100"
                  value={formData.price}
                  onChange={handleFieldChange}
                />
                {errors.price && <span className="form-error-text">{errors.price}</span>}
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="specific-pooja-description">
                  Description <span className="form-required">*</span>
                </label>
                <textarea
                  id="specific-pooja-description"
                  name="description"
                  rows="3"
                  className={`form-textarea ${errors.description ? 'has-error' : ''}`}
                  placeholder="Enter specific pooja details, rituals, and sankalpam inclusions"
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
                {isEditing ? 'Update Specific Pooja' : 'Save Specific Pooja'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
