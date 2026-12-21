import { useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';

export function StarRaasiPoojaFormPage({
  initialPooja,
  raasiList,
  temples,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialPooja);

  const [formData, setFormData] = useState(() => ({
    raasiId: initialPooja?.raasiId || '',
    raasiname: initialPooja?.raasiname || '',
    starid: initialPooja?.starid || '',
    starname: initialPooja?.starname || '',
    name: initialPooja?.name || '',
    templename: initialPooja?.templename || '',
    deity: initialPooja?.deity || '',
    location: initialPooja?.location || '',
    padam: initialPooja?.padam || '',
    price: initialPooja?.price || '',
  }));
  const [errors, setErrors] = useState({});

  const selectedRaasi = raasiList.find((r) => r.id === formData.raasiId) || null;
  const availableStars = selectedRaasi?.stars || [];

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleRaasiChange = (nextRaasiId) => {
    const matchedRaasi = raasiList.find((r) => r.id === nextRaasiId) || null;
    setFormData((prev) => ({
      ...prev,
      raasiId: nextRaasiId,
      raasiname: matchedRaasi?.raasiname || '',
      starid: '',
      starname: '',
    }));
    setErrors((prev) => ({ ...prev, raasiId: '', starid: '' }));
  };

  const handleStarChange = (nextStarId) => {
    const matchedStar = availableStars.find((s) => s.starid === nextStarId) || null;
    setFormData((prev) => ({
      ...prev,
      starid: nextStarId,
      starname: matchedStar?.starname || '',
    }));
    if (errors.starid) {
      setErrors((prev) => ({ ...prev, starid: '' }));
    }
  };

  const handleTempleChange = (nextTemple) => {
    setFormData((prev) => {
      const next = { ...prev, templename: nextTemple };
      if (nextTemple) {
        const matched = temples.find(
          (t) => t.templeName.toLowerCase() === nextTemple.toLowerCase()
        );
        if (matched) {
          if (!prev.deity.trim() && matched.mainDeity) {
            next.deity = matched.mainDeity;
          }
          if (!prev.location.trim()) {
            next.location = [matched.location, matched.city, matched.state]
              .filter(Boolean)
              .join(', ');
          }
        }
      }
      return next;
    });

    setErrors((prev) => ({
      ...prev,
      templename: '',
      deity: '',
      location: '',
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.raasiId) nextErrors.raasiId = 'Select a Raasi.';
    if (!formData.starid) nextErrors.starid = 'Select a Raasi Star.';
    if (!formData.name.trim()) nextErrors.name = 'Pooja Name is required.';
    if (!formData.templename.trim()) nextErrors.templename = 'Temple Name is required.';
    if (!formData.deity.trim()) nextErrors.deity = 'Deity is required.';
    if (!formData.location.trim()) nextErrors.location = 'Location is required.';
    if (!formData.padam.trim()) nextErrors.padam = 'Padam is required.';
    if (!formData.price.toString().trim() || Number(formData.price) <= 0) {
      nextErrors.price = 'Enter a valid Price.';
    }
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required star/raasi pooja fields.', 'error');
      return;
    }

    onSave({
      id: initialPooja?.id || null,
      raasiId: formData.raasiId,
      raasiname: formData.raasiname,
      starid: formData.starid,
      starname: formData.starname,
      name: formData.name.trim(),
      templename: formData.templename.trim(),
      deity: formData.deity.trim(),
      location: formData.location.trim(),
      padam: formData.padam.trim(),
      price: formData.price.toString().trim(),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Star/Raasi Pooja' : 'Add New Star/Raasi Pooja'}
          </h2>
          <p className="form-page-sub">Poojas &bull; Star/Raasi Pooja Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Star/Raasi Pooja Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>
              {isEditing ? 'Edit Star/Raasi Pooja Details' : 'New Star/Raasi Pooja Registration'}
            </span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="srp-raasi">
                  Select Raasi <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="srp-raasi"
                  value={formData.raasiId}
                  options={raasiList.map((r) => ({ value: r.id, label: r.raasiname }))}
                  onChange={handleRaasiChange}
                  placeholder="Select Raasi"
                  searchPlaceholder="Search raasi..."
                  hasError={Boolean(errors.raasiId)}
                  allowClear
                  ariaLabel="Select Raasi"
                />
                {errors.raasiId && (
                  <span className="form-error-text">{errors.raasiId}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-star">
                  Select Raasi Star <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="srp-star"
                  value={formData.starid}
                  options={availableStars.map((s) => ({
                    value: s.starid,
                    label: s.starname,
                  }))}
                  onChange={handleStarChange}
                  placeholder={formData.raasiId ? 'Select Raasi Star' : 'Select Raasi first'}
                  searchPlaceholder="Search star..."
                  disabled={!formData.raasiId}
                  hasError={Boolean(errors.starid)}
                  allowClear
                  ariaLabel="Select Raasi Star"
                />
                {errors.starid && (
                  <span className="form-error-text">{errors.starid}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-name">
                  Name <span className="form-required">*</span>
                </label>
                <input
                  id="srp-name"
                  name="name"
                  type="text"
                  className={`form-input ${errors.name ? 'has-error' : ''}`}
                  placeholder="e.g., Ashwini Nakshatra Parihara Pooja"
                  value={formData.name}
                  onChange={handleFieldChange}
                />
                {errors.name && <span className="form-error-text">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-temple">
                  Temple Name <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="srp-temple"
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
                <label className="form-label" htmlFor="srp-deity">
                  Deity <span className="form-required">*</span>
                </label>
                <input
                  id="srp-deity"
                  name="deity"
                  type="text"
                  className={`form-input ${errors.deity ? 'has-error' : ''}`}
                  placeholder="e.g., Lord Shiva (Vishwanath)"
                  value={formData.deity}
                  onChange={handleFieldChange}
                />
                {errors.deity && <span className="form-error-text">{errors.deity}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-location">
                  Location <span className="form-required">*</span>
                </label>
                <input
                  id="srp-location"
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
                <label className="form-label" htmlFor="srp-padam">
                  Padam <span className="form-required">*</span>
                </label>
                <input
                  id="srp-padam"
                  name="padam"
                  type="text"
                  className={`form-input ${errors.padam ? 'has-error' : ''}`}
                  placeholder="e.g., 1st Padam"
                  value={formData.padam}
                  onChange={handleFieldChange}
                />
                {errors.padam && <span className="form-error-text">{errors.padam}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-price">
                  Price (&#8377;) <span className="form-required">*</span>
                </label>
                <input
                  id="srp-price"
                  name="price"
                  type="number"
                  min="1"
                  className={`form-input ${errors.price ? 'has-error' : ''}`}
                  placeholder="e.g., 1500"
                  value={formData.price}
                  onChange={handleFieldChange}
                />
                {errors.price && <span className="form-error-text">{errors.price}</span>}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Star/Raasi Pooja' : 'Save Star/Raasi Pooja'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
