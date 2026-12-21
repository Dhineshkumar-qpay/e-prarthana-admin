import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { FAMOUS_TEMPLE_DEITY_CATEGORIES } from '../data/initialData';

const MAX_IMAGE_SIZE_BYTES = 1024 * 1024;

export function FamousTempleFormPage({
  initialFamousTemple,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialFamousTemple);

  const [statesDistricts, setStatesDistricts] = useState({});
  const [formData, setFormData] = useState(() => ({
    templeName: initialFamousTemple?.templeName || '',
    deityCategory: initialFamousTemple?.deityCategory || '',
    mainDeity: initialFamousTemple?.mainDeity || '',
    otherDeities: initialFamousTemple?.otherDeities || '',
    poojaCost: initialFamousTemple?.poojaCost || '',
    leadTime: initialFamousTemple?.leadTime || '',
    location: initialFamousTemple?.location || '',
    nearestTown: initialFamousTemple?.nearestTown || '',
    state: initialFamousTemple?.state || '',
    district: initialFamousTemple?.district || '',
    image: initialFamousTemple?.image || '',
    galleryImage: initialFamousTemple?.galleryImage || '',
    description: initialFamousTemple?.description || '',
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let ignore = false;
    fetch('/india_states_districts.json')
      .then((res) => (res.ok ? res.json() : {}))
      .then((data) => {
        if (!ignore && data && typeof data === 'object') {
          setStatesDistricts(data);
        }
      })
      .catch(() => {
        // Keep empty map if JSON fails to load
      });
    return () => {
      ignore = true;
    };
  }, []);

  const stateOptions = useMemo(() => Object.keys(statesDistricts).sort(), [statesDistricts]);

  const districtOptions = useMemo(() => {
    if (!formData.state) return [];
    const list = statesDistricts[formData.state];
    return Array.isArray(list) ? list : [];
  }, [statesDistricts, formData.state]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleStateChange = (nextState) => {
    const nextDistricts = Array.isArray(statesDistricts[nextState])
      ? statesDistricts[nextState]
      : [];
    setFormData((prev) => ({
      ...prev,
      state: nextState,
      district: nextDistricts.includes(prev.district) ? prev.district : '',
    }));
    setErrors((prev) => ({ ...prev, state: '', district: '' }));
  };

  const handleDistrictChange = (nextDistrict) => {
    setFormData((prev) => ({ ...prev, district: nextDistrict }));
    if (errors.district) {
      setErrors((prev) => ({ ...prev, district: '' }));
    }
  };

  const handleImageUpload = (fieldName) => (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      if (onNotify) onNotify('Please select a valid image file.', 'error');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      if (onNotify) onNotify('Image must be 1 MB or smaller.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        if (onNotify) onNotify('Unable to read the selected image.', 'error');
        return;
      }
      setFormData((prev) => ({ ...prev, [fieldName]: reader.result }));
      if (errors[fieldName]) {
        setErrors((prev) => ({ ...prev, [fieldName]: '' }));
      }
    };
    reader.onerror = () => {
      if (onNotify) onNotify('Unable to read the selected image.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.templeName.trim()) {
      nextErrors.templeName = 'Temple Name is required.';
    }
    if (!formData.deityCategory.trim()) {
      nextErrors.deityCategory = 'Deity Category is required.';
    }
    if (!formData.mainDeity.trim()) {
      nextErrors.mainDeity = 'Main Deity is required.';
    }
    if (!formData.poojaCost.toString().trim() || Number(formData.poojaCost) <= 0) {
      nextErrors.poojaCost = 'Enter a valid Pooja Cost.';
    }
    if (!formData.leadTime.trim()) {
      nextErrors.leadTime = 'Lead Time is required.';
    }
    if (!formData.location.trim()) {
      nextErrors.location = 'Location is required.';
    }
    if (!formData.nearestTown.trim()) {
      nextErrors.nearestTown = 'Nearest Town is required.';
    }
    if (!formData.state.trim()) {
      nextErrors.state = 'State is required.';
    }
    if (!formData.district.trim()) {
      nextErrors.district = 'District is required.';
    }
    if (!formData.image.trim()) {
      nextErrors.image = 'Temple Image is required.';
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
      if (onNotify) onNotify('Please complete all required famous temple fields.', 'error');
      return;
    }

    onSave({
      id: initialFamousTemple?.id || null,
      templeName: formData.templeName.trim(),
      deityCategory: formData.deityCategory.trim(),
      mainDeity: formData.mainDeity.trim(),
      otherDeities: formData.otherDeities.trim(),
      poojaCost: Number(formData.poojaCost).toFixed(2),
      leadTime: formData.leadTime.trim(),
      location: formData.location.trim(),
      nearestTown: formData.nearestTown.trim(),
      state: formData.state.trim(),
      district: formData.district.trim(),
      image: formData.image.trim(),
      galleryImage: formData.galleryImage.trim(),
      description: formData.description.trim(),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Famous Temple' : 'Add New Famous Temple'}
          </h2>
          <p className="form-page-sub">
            Shopping &bull; Most Famous Temples Entry Form
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Famous Temple Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Famous Temple Details' : 'New Famous Temple Entry'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="ft-name">
                  Temple Name <span className="form-required">*</span>
                </label>
                <input
                  id="ft-name"
                  name="templeName"
                  type="text"
                  className={`form-input ${errors.templeName ? 'has-error' : ''}`}
                  placeholder="e.g., Aadi Kumbeswarar Temple"
                  value={formData.templeName}
                  onChange={handleFieldChange}
                />
                {errors.templeName && (
                  <span className="form-error-text">{errors.templeName}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-deity-cat">
                  Deity Category <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="ft-deity-cat"
                  value={formData.deityCategory}
                  options={FAMOUS_TEMPLE_DEITY_CATEGORIES}
                  onChange={(nextCat) => {
                    setFormData((prev) => ({ ...prev, deityCategory: nextCat }));
                    if (errors.deityCategory) {
                      setErrors((prev) => ({ ...prev, deityCategory: '' }));
                    }
                  }}
                  placeholder="Select Deity Category"
                  searchPlaceholder="Search deity category..."
                  hasError={Boolean(errors.deityCategory)}
                  allowClear
                  ariaLabel="Deity Category"
                />
                {errors.deityCategory && (
                  <span className="form-error-text">{errors.deityCategory}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-main-deity">
                  Main Deity <span className="form-required">*</span>
                </label>
                <input
                  id="ft-main-deity"
                  name="mainDeity"
                  type="text"
                  className={`form-input ${errors.mainDeity ? 'has-error' : ''}`}
                  placeholder="e.g., Adikumbeshwarar"
                  value={formData.mainDeity}
                  onChange={handleFieldChange}
                />
                {errors.mainDeity && (
                  <span className="form-error-text">{errors.mainDeity}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-other-deities">
                  Other Deities
                </label>
                <input
                  id="ft-other-deities"
                  name="otherDeities"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Mangalambigai"
                  value={formData.otherDeities}
                  onChange={handleFieldChange}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-cost">
                  Pooja Cost (&#8377;) <span className="form-required">*</span>
                </label>
                <input
                  id="ft-cost"
                  name="poojaCost"
                  type="number"
                  min="1"
                  step="0.01"
                  className={`form-input ${errors.poojaCost ? 'has-error' : ''}`}
                  placeholder="e.g., 250.00"
                  value={formData.poojaCost}
                  onChange={handleFieldChange}
                />
                {errors.poojaCost && (
                  <span className="form-error-text">{errors.poojaCost}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-leadtime">
                  Lead Time <span className="form-required">*</span>
                </label>
                <input
                  id="ft-leadtime"
                  name="leadTime"
                  type="text"
                  className={`form-input ${errors.leadTime ? 'has-error' : ''}`}
                  placeholder="e.g., 5 Days"
                  value={formData.leadTime}
                  onChange={handleFieldChange}
                />
                {errors.leadTime && (
                  <span className="form-error-text">{errors.leadTime}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-location">
                  Location <span className="form-required">*</span>
                </label>
                <input
                  id="ft-location"
                  name="location"
                  type="text"
                  className={`form-input ${errors.location ? 'has-error' : ''}`}
                  placeholder="e.g., Kumbakonam"
                  value={formData.location}
                  onChange={handleFieldChange}
                />
                {errors.location && (
                  <span className="form-error-text">{errors.location}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-nearest-town">
                  Nearest Town <span className="form-required">*</span>
                </label>
                <input
                  id="ft-nearest-town"
                  name="nearestTown"
                  type="text"
                  className={`form-input ${errors.nearestTown ? 'has-error' : ''}`}
                  placeholder="e.g., Kumbakonam"
                  value={formData.nearestTown}
                  onChange={handleFieldChange}
                />
                {errors.nearestTown && (
                  <span className="form-error-text">{errors.nearestTown}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-state">
                  State <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="ft-state"
                  value={formData.state}
                  options={stateOptions}
                  onChange={handleStateChange}
                  placeholder="Select State"
                  searchPlaceholder="Search state..."
                  hasError={Boolean(errors.state)}
                  allowClear
                  allowCustom
                  ariaLabel="State"
                />
                {errors.state && <span className="form-error-text">{errors.state}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-district">
                  District <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="ft-district"
                  value={formData.district}
                  options={districtOptions}
                  onChange={handleDistrictChange}
                  placeholder={formData.state ? 'Select District' : 'Select State first'}
                  searchPlaceholder="Search district..."
                  disabled={!formData.state}
                  hasError={Boolean(errors.district)}
                  allowClear
                  allowCustom
                  ariaLabel="District"
                />
                {errors.district && (
                  <span className="form-error-text">{errors.district}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-image-file">
                  Temple Image Upload (max 1 MB) <span className="form-required">*</span>
                </label>
                <input
                  id="ft-image-file"
                  type="file"
                  accept="image/*"
                  className={`form-input ${errors.image ? 'has-error' : ''}`}
                  onChange={handleImageUpload('image')}
                />
                {errors.image && <span className="form-error-text">{errors.image}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="ft-image-url">
                  Or Image URL
                </label>
                <input
                  id="ft-image-url"
                  name="image"
                  type="url"
                  className={`form-input ${errors.image ? 'has-error' : ''}`}
                  placeholder="https://example.com/temple.jpg"
                  value={formData.image}
                  onChange={handleFieldChange}
                />
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="ft-gallery-url">
                  Gallery Image URL (Optional)
                </label>
                <input
                  id="ft-gallery-url"
                  name="galleryImage"
                  type="url"
                  className="form-input"
                  placeholder="https://example.com/temple-tank.jpg"
                  value={formData.galleryImage}
                  onChange={handleFieldChange}
                />
              </div>

              {formData.image && (
                <div className="form-field form-field-full">
                  <div className="support-payment-pending">
                    <img
                      src={formData.image}
                      alt={formData.templeName || 'Temple preview'}
                    />
                    <span>Temple Image Preview</span>
                  </div>
                </div>
              )}

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="ft-description">
                  Temple Description &amp; History <span className="form-required">*</span>
                </label>
                <textarea
                  id="ft-description"
                  name="description"
                  rows="5"
                  className={`form-textarea ${errors.description ? 'has-error' : ''}`}
                  placeholder="Enter temple architecture, purana history, festivals, and daily pooja timings"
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
                {isEditing ? 'Update Famous Temple' : 'Save Famous Temple'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
