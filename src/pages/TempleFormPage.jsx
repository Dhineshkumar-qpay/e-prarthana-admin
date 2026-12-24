import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TempleModel } from '../models/TempleModel';

export function TempleFormPage({ initialTemple, onSave, onCancel, onNotify }) {
  const isEditing = Boolean(initialTemple);

  const [statesDistricts, setStatesDistricts] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [thumbnailSelection, setThumbnailSelection] = useState(null);
  const [gallerySelections, setGallerySelections] = useState([]);
  const createdObjectUrlsRef = useRef([]);

  const [formData, setFormData] = useState(() => ({
    templename: initialTemple?.templename || '',
    thumbnailimage: initialTemple?.thumbnailimage || '',
    templeimages:
      Array.isArray(initialTemple?.templeimages) &&
      initialTemple.templeimages.length > 0
        ? initialTemple.templeimages
        : [],
    price: initialTemple?.price || '',
    leadtime: initialTemple?.leadtime || '',
    location: initialTemple?.location || '',
    maindiety: initialTemple?.maindiety || '',
    otherdietiesText: Array.isArray(initialTemple?.otherdieties)
      ? initialTemple.otherdieties.join(', ')
      : '',
    nearestdown: initialTemple?.nearestdown || '',
    state: initialTemple?.state || '',
    district: initialTemple?.district || '',
    description: initialTemple?.description || '',
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const createdUrls = createdObjectUrlsRef.current;
    return () => {
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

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

  const stateOptions = useMemo(
    () => Object.keys(statesDistricts).sort(),
    [statesDistricts]
  );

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

  const handleThumbnailFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      if (onNotify) onNotify('Please select a valid thumbnail image file.', 'error');
      return;
    }

    if (thumbnailSelection?.previewUrl) {
      URL.revokeObjectURL(thumbnailSelection.previewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    createdObjectUrlsRef.current.push(previewUrl);
    setThumbnailSelection({ file, previewUrl });
  };

  const handleClearThumbnail = () => {
    if (thumbnailSelection?.previewUrl) {
      URL.revokeObjectURL(thumbnailSelection.previewUrl);
    }
    setThumbnailSelection(null);
    setFormData((prev) => ({ ...prev, thumbnailimage: '' }));
  };

  const handleGalleryFilesChange = (e) => {
    const pickedFiles = Array.from(e.target.files || []);
    e.target.value = '';
    if (pickedFiles.length === 0) return;

    const validFiles = pickedFiles.filter((file) => file.type.startsWith('image/'));
    if (validFiles.length !== pickedFiles.length && onNotify) {
      onNotify('Only image files are allowed for temple gallery.', 'error');
    }
    if (validFiles.length === 0) return;

    const nextEntries = validFiles.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      createdObjectUrlsRef.current.push(previewUrl);
      return {
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        previewUrl,
      };
    });

    setGallerySelections((prev) => [...prev, ...nextEntries]);
  };

  const handleRemoveGalleryFile = (entryId) => {
    setGallerySelections((prev) => {
      const target = prev.find((item) => item.id === entryId);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== entryId);
    });
  };

  const handleExistingUrlChange = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      templeimages: prev.templeimages.map((item, idx) =>
        idx === index ? value : item
      ),
    }));
  };

  const handleAddExistingUrlRow = () => {
    setFormData((prev) => ({
      ...prev,
      templeimages: [...prev.templeimages, ''],
    }));
  };

  const handleRemoveExistingUrlRow = (index) => {
    setFormData((prev) => ({
      ...prev,
      templeimages: prev.templeimages.filter((_, idx) => idx !== index),
    }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.templename.trim()) {
      nextErrors.templename = 'Temple Name is required.';
    }
    if (!formData.maindiety.trim()) {
      nextErrors.maindiety = 'Main Deity is required.';
    }
    if (!formData.price.toString().trim() || Number(formData.price) <= 0) {
      nextErrors.price = 'Enter a valid price.';
    }
    if (!formData.leadtime.trim()) {
      nextErrors.leadtime = 'Lead Time is required.';
    }
    if (!formData.nearestdown.trim()) {
      nextErrors.nearestdown = 'Nearest Town is required.';
    }
    if (!formData.state.trim()) {
      nextErrors.state = 'State is required.';
    }
    if (!formData.district.trim()) {
      nextErrors.district = 'District is required.';
    }
    if (!formData.location.trim()) {
      nextErrors.location = 'Location is required.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please fill all required temple fields.', 'error');
      return;
    }

    const otherDeitiesList = formData.otherdietiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const templeModel = new TempleModel({
      id: initialTemple?.id ?? null,
      templename: formData.templename.trim(),
      thumbnailimage: formData.thumbnailimage.trim(),
      templeimages: formData.templeimages
        .map((url) => url.trim())
        .filter(Boolean),
      price: formData.price.toString().trim(),
      leadtime: formData.leadtime.trim(),
      location: formData.location.trim(),
      maindiety: formData.maindiety.trim(),
      otherdieties: otherDeitiesList,
      nearestdown: formData.nearestdown.trim(),
      district: formData.district.trim(),
      state: formData.state.trim(),
      description: formData.description.trim(),
    });

    setIsSaving(true);
    try {
      await onSave(templeModel, {
        thumbnailFile: thumbnailSelection?.file || null,
        templeImageFiles: gallerySelections.map((entry) => entry.file),
      });
    } finally {
      setIsSaving(false);
    }
  };

  const activeThumbnailPreview =
    thumbnailSelection?.previewUrl || formData.thumbnailimage.trim();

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
                  name="templename"
                  type="text"
                  className={`form-input ${errors.templename ? 'has-error' : ''}`}
                  placeholder="e.g., Aabathsahayeswarar Temple"
                  value={formData.templename}
                  onChange={handleChange}
                />
                {errors.templename && (
                  <span className="form-error-text">{errors.templename}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-deity">
                  Main Deity <span className="form-required">*</span>
                </label>
                <input
                  id="temple-deity"
                  name="maindiety"
                  type="text"
                  className={`form-input ${errors.maindiety ? 'has-error' : ''}`}
                  placeholder="e.g., Aaduturai Perumal"
                  value={formData.maindiety}
                  onChange={handleChange}
                />
                {errors.maindiety && (
                  <span className="form-error-text">{errors.maindiety}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-other-deities">
                  Other Deities (comma separated)
                </label>
                <input
                  id="temple-other-deities"
                  name="otherdietiesText"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Goddess Parvati, Lord Vinayaka"
                  value={formData.otherdietiesText}
                  onChange={handleChange}
                />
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
                  placeholder="e.g., 250"
                  value={formData.price}
                  onChange={handleChange}
                />
                {errors.price && (
                  <span className="form-error-text">{errors.price}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-leadtime">
                  Lead Time <span className="form-required">*</span>
                </label>
                <input
                  id="temple-leadtime"
                  name="leadtime"
                  type="text"
                  className={`form-input ${errors.leadtime ? 'has-error' : ''}`}
                  placeholder="e.g., 3 days"
                  value={formData.leadtime}
                  onChange={handleChange}
                />
                {errors.leadtime && (
                  <span className="form-error-text">{errors.leadtime}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-nearest-town">
                  Nearest Town <span className="form-required">*</span>
                </label>
                <input
                  id="temple-nearest-town"
                  name="nearestdown"
                  type="text"
                  className={`form-input ${errors.nearestdown ? 'has-error' : ''}`}
                  placeholder="e.g., Kumbakonam"
                  value={formData.nearestdown}
                  onChange={handleChange}
                />
                {errors.nearestdown && (
                  <span className="form-error-text">{errors.nearestdown}</span>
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
                {errors.state && (
                  <span className="form-error-text">{errors.state}</span>
                )}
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
                {errors.district && (
                  <span className="form-error-text">{errors.district}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-thumbnail-file">
                  Upload Thumbnail Image (image)
                </label>
                <input
                  id="temple-thumbnail-file"
                  type="file"
                  accept="image/*"
                  className="form-input"
                  onChange={handleThumbnailFileChange}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-thumbnail">
                  Or Thumbnail Image URL
                </label>
                <input
                  id="temple-thumbnail"
                  name="thumbnailimage"
                  type="text"
                  className="form-input"
                  placeholder="http://localhost:3000/uploads/temples/..."
                  value={formData.thumbnailimage}
                  onChange={handleChange}
                />
              </div>

              {activeThumbnailPreview && (
                <div className="form-field form-field-full">
                  <div className="support-payment-pending">
                    <img
                      src={activeThumbnailPreview}
                      alt={formData.templename || 'Thumbnail preview'}
                    />
                    <div>
                      <div>
                        {thumbnailSelection?.file
                          ? `Selected: ${thumbnailSelection.file.name}`
                          : 'Saved Thumbnail Preview'}
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={handleClearThumbnail}
                      >
                        Remove Thumbnail
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="temple-location">
                  Location <span className="form-required">*</span>
                </label>
                <input
                  id="temple-location"
                  name="location"
                  type="text"
                  className={`form-input ${errors.location ? 'has-error' : ''}`}
                  placeholder="e.g., Tirukkoodaloor (Tiruvaiyaru) near Kumbakonam."
                  value={formData.location}
                  onChange={handleChange}
                />
                {errors.location && (
                  <span className="form-error-text">{errors.location}</span>
                )}
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="temple-description">
                  Description
                </label>
                <textarea
                  id="temple-description"
                  name="description"
                  rows="3"
                  className="form-textarea"
                  placeholder="Enter temple significance and history"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">
                  Temple Gallery Images (images) &bull;{' '}
                  {gallerySelections.length + formData.templeimages.length} selected
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleAddExistingUrlRow}
                >
                  <PlusIcon className="icon-circle-svg" />
                  <span>Add Image URL</span>
                </button>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="temple-images-files">
                  Upload Temple Images (Multiple)
                </label>
                <input
                  id="temple-images-files"
                  type="file"
                  accept="image/*"
                  multiple
                  className="form-input"
                  onChange={handleGalleryFilesChange}
                />
              </div>

              {gallerySelections.length > 0 && (
                <div className="support-payment-grid">
                  {gallerySelections.map((entry) => (
                    <div key={entry.id} className="support-payment-card">
                      <div className="support-payment-preview">
                        <img src={entry.previewUrl} alt={entry.file.name} />
                      </div>
                      <div className="support-payment-card-actions">
                        <span className="table-sub-text">{entry.file.name}</span>
                        <button
                          type="button"
                          className="icon-circle-btn is-danger"
                          onClick={() => handleRemoveGalleryFile(entry.id)}
                          title="Remove selected image"
                          aria-label={`Remove ${entry.file.name}`}
                        >
                          <TrashIcon className="icon-circle-svg" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {formData.templeimages.map((imageUrl, idx) => (
                <div key={`temple-img-${idx}`} className="raasi-star-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor={`temple-image-url-${idx}`}>
                      Saved Image URL {idx + 1}
                    </label>
                    <input
                      id={`temple-image-url-${idx}`}
                      type="text"
                      className="form-input"
                      placeholder="http://localhost:3000/uploads/temples/..."
                      value={imageUrl}
                      onChange={(e) => handleExistingUrlChange(idx, e.target.value)}
                    />
                  </div>
                  <div className="event-temple-remove-wrap">
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveExistingUrlRow(idx)}
                      title="Remove image URL"
                      aria-label={`Remove image URL ${idx + 1}`}
                    >
                      <TrashIcon className="icon-circle-svg" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={onCancel}
                disabled={isSaving}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSaving}>
                {isSaving
                  ? 'Uploading & Saving...'
                  : isEditing
                    ? 'Update Temple'
                    : 'Save Temple'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
