import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { PoojaPackageModel } from '../models/PoojaPackageModel';

export function StarRaasiPoojaFormPage({
  initialPooja,
  categories = [],
  subCategories = [],
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialPooja);

  const [isSaving, setIsSaving] = useState(false);
  const [imageSelection, setImageSelection] = useState(null);
  const createdObjectUrlsRef = useRef([]);

  const [formData, setFormData] = useState(() => ({
    categoryid:
      initialPooja?.categoryid !== undefined &&
        initialPooja?.categoryid !== null
        ? String(initialPooja.categoryid)
        : '',
    subcategoryid:
      initialPooja?.subcategoryid !== undefined &&
        initialPooja?.subcategoryid !== null
        ? String(initialPooja.subcategoryid)
        : '',
    poojaname: initialPooja?.poojaname || initialPooja?.name || '',
    image: initialPooja?.image || '',
    description: initialPooja?.description || '',
    poojatype: initialPooja?.poojatype || 'star_rasi',
    status: initialPooja?.status || 'active',
  }));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const createdUrls = createdObjectUrlsRef.current;
    return () => {
      createdUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const filteredSubCategories = useMemo(() => {
    if (!formData.categoryid) return [];
    return subCategories.filter(
      (sub) =>
        String(sub.categoryid ?? sub.mainCategoryId) ===
        String(formData.categoryid)
    );
  }, [subCategories, formData.categoryid]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleCategoryChange = (nextCategoryId) => {
    setFormData((prev) => {
      const stillValidSub = subCategories.some(
        (sub) =>
          String(sub.id) === String(prev.subcategoryid) &&
          String(sub.categoryid ?? sub.mainCategoryId) === String(nextCategoryId)
      );
      return {
        ...prev,
        categoryid: nextCategoryId,
        subcategoryid: stillValidSub ? prev.subcategoryid : '',
      };
    });
    setErrors((prev) => ({
      ...prev,
      categoryid: '',
      subcategoryid: '',
    }));
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      if (onNotify) onNotify('Please select a valid pooja image file.', 'error');
      return;
    }

    if (imageSelection?.previewUrl) {
      URL.revokeObjectURL(imageSelection.previewUrl);
    }

    const previewUrl = URL.createObjectURL(file);
    createdObjectUrlsRef.current.push(previewUrl);
    setImageSelection({ file, previewUrl });
  };

  const handleClearImage = () => {
    if (imageSelection?.previewUrl) {
      URL.revokeObjectURL(imageSelection.previewUrl);
    }
    setImageSelection(null);
    setFormData((prev) => ({ ...prev, image: '' }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.categoryid) {
      nextErrors.categoryid = 'Select a main category.';
    }
    if (!formData.subcategoryid) {
      nextErrors.subcategoryid = 'Select a sub category.';
    }
    if (!formData.poojaname.trim()) {
      nextErrors.poojaname = 'Pooja Name / Raasi is required.';
    }
    if (!formData.description.trim()) {
      nextErrors.description = 'Description / Stars is required.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) {
        onNotify('Please complete all required star/raasi pooja fields.', 'error');
      }
      return;
    }

    const starRasiModel = new PoojaPackageModel({
      id: initialPooja?.id ?? null,
      categoryid: Number(formData.categoryid) || formData.categoryid,
      subcategoryid: Number(formData.subcategoryid) || formData.subcategoryid,
      poojaname: formData.poojaname.trim(),
      image: formData.image.trim() || null,
      description: formData.description.trim(),
      specifications: null,
      packageprice: null,
      poojatype: formData.poojatype || 'star_rasi',
      status: formData.status || 'active',
    });

    setIsSaving(true);
    try {
      await onSave(starRasiModel, {
        imageFile: imageSelection?.file || null,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const activeImagePreview = imageSelection?.previewUrl || formData.image.trim();

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Star/Raasi Pooja' : 'Add New Star/Raasi Pooja'}
          </h2>
          <p className="form-page-sub">Poojas &bull; Star/Raasi Pooja Entry Form</p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onCancel}
          disabled={isSaving}
        >
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Star/Raasi Pooja Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>
              {isEditing
                ? 'Edit Star/Raasi Pooja Details'
                : 'New Star/Raasi Pooja Registration'}
            </span>
            <span className="panel-accent-tag">
              {isEditing ? 'Edit Mode' : 'New Entry'}
            </span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="srp-category">
                  Main Category <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="srp-category"
                  value={formData.categoryid}
                  options={categories.map((cat) => ({
                    value: String(cat.id),
                    label: cat.categoryname || cat.name,
                  }))}
                  onChange={handleCategoryChange}
                  placeholder="Select Main Category"
                  searchPlaceholder="Search main category..."
                  hasError={Boolean(errors.categoryid)}
                  allowClear
                  ariaLabel="Select Main Category"
                />
                {errors.categoryid && (
                  <span className="form-error-text">{errors.categoryid}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-subcategory">
                  Sub Category <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="srp-subcategory"
                  value={formData.subcategoryid}
                  options={filteredSubCategories.map((sub) => ({
                    value: String(sub.id),
                    label: sub.subcategoryname || sub.name,
                  }))}
                  onChange={(nextSubId) => {
                    setFormData((prev) => ({ ...prev, subcategoryid: nextSubId }));
                    if (errors.subcategoryid) {
                      setErrors((prev) => ({ ...prev, subcategoryid: '' }));
                    }
                  }}
                  placeholder={
                    formData.categoryid
                      ? 'Select Sub Category'
                      : 'Select Main Category first'
                  }
                  searchPlaceholder="Search sub category..."
                  disabled={!formData.categoryid}
                  hasError={Boolean(errors.subcategoryid)}
                  allowClear
                  ariaLabel="Select Sub Category"
                />
                {errors.subcategoryid && (
                  <span className="form-error-text">{errors.subcategoryid}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-name">
                  Raasi Name<span className="form-required">*</span>
                </label>
                <input
                  id="srp-name"
                  name="poojaname"
                  type="text"
                  className={`form-input ${errors.poojaname ? 'has-error' : ''}`}
                  placeholder="e.g., Mesham"
                  value={formData.poojaname}
                  onChange={handleFieldChange}
                />
                {errors.poojaname && (
                  <span className="form-error-text">{errors.poojaname}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-type">
                  Pooja Type
                </label>
                <SearchableSelect
                  id="srp-type"
                  value={formData.poojatype}
                  options={[{ value: 'star_rasi', label: 'star_rasi' }]}
                  onChange={(nextType) =>
                    setFormData((prev) => ({
                      ...prev,
                      poojatype: nextType || 'star_rasi',
                    }))
                  }
                  placeholder="star_rasi"
                  searchPlaceholder="Search pooja type..."
                  ariaLabel="Pooja Type"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-status">
                  Status <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="srp-status"
                  value={formData.status}
                  options={[
                    { value: 'active', label: 'active' },
                    { value: 'inactive', label: 'inactive' },
                  ]}
                  onChange={(nextStatus) =>
                    setFormData((prev) => ({
                      ...prev,
                      status: nextStatus || 'active',
                    }))
                  }
                  placeholder="Select Status"
                  searchPlaceholder="Search status..."
                  ariaLabel="Status"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="srp-image-file">
                  Upload Pooja Image (Optional)
                </label>
                <input
                  id="srp-image-file"
                  type="file"
                  accept="image/*"
                  className="form-input"
                  onChange={handleImageFileChange}
                />
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="srp-image-url">
                  Or Image URL (Optional)
                </label>
                <input
                  id="srp-image-url"
                  name="image"
                  type="text"
                  className="form-input"
                  placeholder="Leave blank if not needed"
                  value={formData.image}
                  onChange={handleFieldChange}
                />
              </div>

              {activeImagePreview && (
                <div className="form-field form-field-full">
                  <div className="support-payment-pending">
                    <img
                      src={activeImagePreview}
                      alt={formData.poojaname || 'Star/Raasi pooja image preview'}
                    />
                    <div>
                      <div>
                        {imageSelection?.file
                          ? `Selected: ${imageSelection.file.name}`
                          : 'Saved Pooja Image Preview'}
                      </div>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={handleClearImage}
                      >
                        Remove Image
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="srp-description">
                  Stars <span className="form-required">*</span>
                </label>
                <textarea
                  id="srp-description"
                  name="description"
                  rows="3"
                  className={`form-textarea ${errors.description ? 'has-error' : ''}`}
                  placeholder="e.g., Aswini, Bharani, Krithigai"
                  value={formData.description}
                  onChange={handleFieldChange}
                />
                {errors.description && (
                  <span className="form-error-text">{errors.description}</span>
                )}
              </div>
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
                  ? 'Saving...'
                  : isEditing
                    ? 'Update Star/Raasi Pooja'
                    : 'Save Star/Raasi Pooja'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
