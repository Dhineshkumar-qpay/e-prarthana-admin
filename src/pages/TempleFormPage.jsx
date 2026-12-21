import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';

export function TempleFormPage({ initialTemple, onSave, onCancel, onNotify }) {
  const isEditing = Boolean(initialTemple);

  const [statesDistricts, setStatesDistricts] = useState({});
  const [formData, setFormData] = useState(() => ({
    templeName: initialTemple?.templeName || '',
    city: initialTemple?.city || '',
    price: initialTemple?.price || '',
    leadTime: initialTemple?.leadTime || '',
    location: initialTemple?.location || '',
    mainDeity: initialTemple?.mainDeity || '',
    nearestTown: initialTemple?.nearestTown || '',
    state: initialTemple?.state || '',
    district: initialTemple?.district || '',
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

  const handleChange = (e) => {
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
    setErrors((prev) => ({
      ...prev,
      state: '',
      district: '',
    }));
  };

  const handleDistrictChange = (nextDistrict) => {
    setFormData((prev) => ({ ...prev, district: nextDistrict }));
    if (errors.district) {
      setErrors((prev) => ({ ...prev, district: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.templeName.trim()) nextErrors.templeName = 'Temple Name is required.';
    if (!formData.city.trim()) nextErrors.city = 'City is required.';
    if (!formData.price.toString().trim() || Number(formData.price) <= 0) {
      nextErrors.price = 'Enter a valid price.';
    }
    if (!formData.leadTime.trim()) nextErrors.leadTime = 'Lead Time is required.';
    if (!formData.location.trim()) nextErrors.location = 'Location is required.';
    if (!formData.mainDeity.trim()) nextErrors.mainDeity = 'Main Deity is required.';
    if (!formData.nearestTown.trim()) nextErrors.nearestTown = 'Nearest Town is required.';
    if (!formData.state.trim()) nextErrors.state = 'State is required.';
    if (!formData.district.trim()) nextErrors.district = 'District is required.';
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please fill all required temple fields.', 'error');
      return;
    }

    onSave({
      id: initialTemple?.id || null,
      templeName: formData.templeName.trim(),
      city: formData.city.trim(),
      price: formData.price.toString().trim(),
      leadTime: formData.leadTime.trim(),
      location: formData.location.trim(),
      mainDeity: formData.mainDeity.trim(),
      nearestTown: formData.nearestTown.trim(),
      district: formData.district.trim(),
      state: formData.state.trim(),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Temple Details' : 'Add New Temple'}
          </h2>
          <p className="form-page-sub">Temples Registry &bull; Temple Profile Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Temple Details Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Temple Details' : 'New Temple Registration'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="temple-name">
                  Temple Name <span className="form-required">*</span>
                </label>
                <input
                  id="temple-name"
                  name="templeName"
                  type="text"
                  className={`form-input ${errors.templeName ? 'has-error' : ''}`}
                  placeholder="e.g., Sri Meenakshi Temple"
                  value={formData.templeName}
                  onChange={handleChange}
                />
                {errors.templeName && (
                  <span className="form-error-text">{errors.templeName}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-deity">
                  Main Deity <span className="form-required">*</span>
                </label>
                <input
                  id="temple-deity"
                  name="mainDeity"
                  type="text"
                  className={`form-input ${errors.mainDeity ? 'has-error' : ''}`}
                  placeholder="e.g., Goddess Meenakshi"
                  value={formData.mainDeity}
                  onChange={handleChange}
                />
                {errors.mainDeity && <span className="form-error-text">{errors.mainDeity}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-price">
                  Price (INR) <span className="form-required">*</span>
                </label>
                <input
                  id="temple-price"
                  name="price"
                  type="number"
                  min="1"
                  className={`form-input ${errors.price ? 'has-error' : ''}`}
                  placeholder="e.g., 1251"
                  value={formData.price}
                  onChange={handleChange}
                />
                {errors.price && <span className="form-error-text">{errors.price}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-leadtime">
                  Lead Time <span className="form-required">*</span>
                </label>
                <input
                  id="temple-leadtime"
                  name="leadTime"
                  type="text"
                  className={`form-input ${errors.leadTime ? 'has-error' : ''}`}
                  placeholder="e.g., 3 Days"
                  value={formData.leadTime}
                  onChange={handleChange}
                />
                {errors.leadTime && <span className="form-error-text">{errors.leadTime}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-city">
                  City <span className="form-required">*</span>
                </label>
                <input
                  id="temple-city"
                  name="city"
                  type="text"
                  className={`form-input ${errors.city ? 'has-error' : ''}`}
                  placeholder="e.g., Madurai"
                  value={formData.city}
                  onChange={handleChange}
                />
                {errors.city && <span className="form-error-text">{errors.city}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-nearest-town">
                  Nearest Town <span className="form-required">*</span>
                </label>
                <input
                  id="temple-nearest-town"
                  name="nearestTown"
                  type="text"
                  className={`form-input ${errors.nearestTown ? 'has-error' : ''}`}
                  placeholder="e.g., Madurai"
                  value={formData.nearestTown}
                  onChange={handleChange}
                />
                {errors.nearestTown && (
                  <span className="form-error-text">{errors.nearestTown}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-state">
                  State <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="temple-state"
                  value={formData.state}
                  options={stateOptions}
                  onChange={handleStateChange}
                  placeholder="Select State"
                  searchPlaceholder="Search state..."
                  hasError={Boolean(errors.state)}
                  allowClear
                  ariaLabel="Select State"
                />
                {errors.state && <span className="form-error-text">{errors.state}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-district">
                  District <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="temple-district"
                  value={formData.district}
                  options={districtOptions}
                  onChange={handleDistrictChange}
                  placeholder={formData.state ? 'Select District' : 'Select state first'}
                  searchPlaceholder="Search district..."
                  disabled={!formData.state}
                  hasError={Boolean(errors.district)}
                  allowClear
                  emptyMessage="No districts found for selected state"
                  ariaLabel="Select District"
                />
                {errors.district && <span className="form-error-text">{errors.district}</span>}
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="temple-location">
                  Location <span className="form-required">*</span>
                </label>
                <input
                  id="temple-location"
                  name="location"
                  type="text"
                  className={`form-input ${errors.location ? 'has-error' : ''}`}
                  placeholder="e.g., Madurai Main, Near Vaigai River"
                  value={formData.location}
                  onChange={handleChange}
                />
                {errors.location && <span className="form-error-text">{errors.location}</span>}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Temple' : 'Save Temple'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
