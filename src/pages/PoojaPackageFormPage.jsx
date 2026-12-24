import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { PoojaPackageModel } from '../models/PoojaPackageModel';

export function PoojaPackageFormPage({
  initialPackage,
  categories = [],
  subCategories = [],
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialPackage);

  const [isSaving, setIsSaving] = useState(false);
  const [imageSelection, setImageSelection] = useState(null);
  const createdObjectUrlsRef = useRef([]);

  const [formData, setFormData] = useState(() => ({
    categoryid:
      initialPackage?.categoryid !== undefined &&
      initialPackage?.categoryid !== null
        ? String(initialPackage.categoryid)
        : '',
    subcategoryid:
      initialPackage?.subcategoryid !== undefined &&
      initialPackage?.subcategoryid !== null
        ? String(initialPackage.subcategoryid)
        : '',
    poojaname: initialPackage?.poojaname || initialPackage?.packagename || '',
    image: initialPackage?.image || '',
    description: initialPackage?.description || '',
    packageprice:
      initialPackage?.packageprice || initialPackage?.packagecost || '',
    poojatype: initialPackage?.poojatype || 'package',
    status: initialPackage?.status || 'active',
    specifications:
      Array.isArray(initialPackage?.specifications) &&
      initialPackage.specifications.length > 0
        ? initialPackage.specifications.map((s) => String(s || ''))
        : [''],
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
    if (errors.image) {
      setErrors((prev) => ({ ...prev, image: '' }));
    }
  };

  const handleClearImage = () => {
    if (imageSelection?.previewUrl) {
      URL.revokeObjectURL(imageSelection.previewUrl);
    }
    setImageSelection(null);
    setFormData((prev) => ({ ...prev, image: '' }));
  };

  const handleSpecChange = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      specifications: prev.specifications.map((entry, idx) =>
        idx === index ? value : entry
      ),
    }));
    if (errors[`spec_${index}`]) {
      setErrors((prev) => ({ ...prev, [`spec_${index}`]: '' }));
    }
  };

  const handleAddSpecRow = () => {
    setFormData((prev) => ({
      ...prev,
      specifications: [...prev.specifications, ''],
    }));
  };

  const handleRemoveSpecRow = (index) => {
    setFormData((prev) => {
      if (prev.specifications.length <= 1) return prev;
      return {
        ...prev,
        specifications: prev.specifications.filter((_, idx) => idx !== index),
      };
    });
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
      nextErrors.poojaname = 'Pooja Name is required.';
    }
    if (
      !formData.packageprice.toString().trim() ||
      Number(formData.packageprice) <= 0
    ) {
      nextErrors.packageprice = 'Enter a valid Package Price.';
    }
    if (!formData.description.trim()) {
      nextErrors.description = 'Description is required.';
    }
    if (!imageSelection?.file && !formData.image.trim()) {
      nextErrors.image = 'Upload a pooja image or enter an image URL.';
    }

    const validSpecs = formData.specifications.filter((item) => item.trim());
    if (validSpecs.length === 0) {
      nextErrors.spec_0 = 'Enter at least one specification.';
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
        onNotify('Please complete all required pooja package fields.', 'error');
      }
      return;
    }

    const poojaModel = new PoojaPackageModel({
      id: initialPackage?.id ?? null,
      categoryid: Number(formData.categoryid) || formData.categoryid,
      subcategoryid: Number(formData.subcategoryid) || formData.subcategoryid,
      poojaname: formData.poojaname.trim(),
      image: formData.image.trim(),
      description: formData.description.trim(),
      specifications: formData.specifications
        .map((item) => item.trim())
        .filter(Boolean),
      packageprice: formData.packageprice.toString().trim(),
      poojatype: formData.poojatype || 'package',
      status: formData.status || 'active',
    });

    setIsSaving(true);
    try {
      await onSave(poojaModel, {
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
            {isEditing ? 'Edit Pooja Package' : 'Add New Pooja Package'}
          </h2>
          <p className="form-page-sub">Poojas &bull; Pooja Packages Entry Form</p>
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

      <section className="panel-card" aria-label="Pooja Package Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>
              {isEditing ? 'Edit Pooja Package Details' : 'New Pooja Package Registration'}
            </span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="pkg-category">
                  Main Category <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="pkg-category"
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
                <label className="form-label" htmlFor="pkg-subcategory">
                  Sub Category <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="pkg-subcategory"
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
                <label className="form-label" htmlFor="pkg-name">
                  Pooja Name <span className="form-required">*</span>
                </label>
                <input
                  id="pkg-name"
                  name="poojaname"
                  type="text"
                  className={`form-input ${errors.poojaname ? 'has-error' : ''}`}
                  placeholder="e.g., Pancha Boodha Stala Pooja Package - 5 temples"
                  value={formData.poojaname}
                  onChange={handleFieldChange}
                />
                {errors.poojaname && (
                  <span className="form-error-text">{errors.poojaname}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="pkg-price">
                  Package Price (&#8377;) <span className="form-required">*</span>
                </label>
                <input
                  id="pkg-price"
                  name="packageprice"
                  type="number"
                  min="1"
                  className={`form-input ${errors.packageprice ? 'has-error' : ''}`}
                  placeholder="e.g., 925"
                  value={formData.packageprice}
                  onChange={handleFieldChange}
                />
                {errors.packageprice && (
                  <span className="form-error-text">{errors.packageprice}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="pkg-type">
                  Pooja Type
                </label>
                <SearchableSelect
                  id="pkg-type"
                  value={formData.poojatype}
                  options={[{ value: 'package', label: 'package' }]}
                  onChange={(nextType) =>
                    setFormData((prev) => ({
                      ...prev,
                      poojatype: nextType || 'package',
                    }))
                  }
                  placeholder="package"
                  searchPlaceholder="Search pooja type..."
                  ariaLabel="Pooja Type"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="pkg-status">
                  Status <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="pkg-status"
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
                <label className="form-label" htmlFor="pkg-image-file">
                  Upload Pooja Image (image) <span className="form-required">*</span>
                </label>
                <input
                  id="pkg-image-file"
                  type="file"
                  accept="image/*"
                  className={`form-input ${errors.image ? 'has-error' : ''}`}
                  onChange={handleImageFileChange}
                />
                {errors.image && (
                  <span className="form-error-text">{errors.image}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="pkg-image-url">
                  Or Image URL
                </label>
                <input
                  id="pkg-image-url"
                  name="image"
                  type="text"
                  className={`form-input ${errors.image ? 'has-error' : ''}`}
                  placeholder="http://localhost:3000/uploads/poojas/..."
                  value={formData.image}
                  onChange={handleFieldChange}
                />
              </div>

              {activeImagePreview && (
                <div className="form-field form-field-full">
                  <div className="support-payment-pending">
                    <img
                      src={activeImagePreview}
                      alt={formData.poojaname || 'Pooja image preview'}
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
                <label className="form-label" htmlFor="pkg-desc">
                  Description <span className="form-required">*</span>
                </label>
                <textarea
                  id="pkg-desc"
                  name="description"
                  rows="3"
                  className={`form-textarea ${errors.description ? 'has-error' : ''}`}
                  placeholder="e.g., Perform pooja at Pancha Boodha Stalams"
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
                  Specifications ({formData.specifications.length})
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleAddSpecRow}
                >
                  <PlusIcon className="icon-circle-svg" />
                  <span>Add Specification</span>
                </button>
              </div>

              {formData.specifications.map((spec, idx) => (
                <div key={`pkg-spec-${idx}`} className="raasi-star-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor={`pkg-spec-input-${idx}`}>
                      Specification {idx + 1} <span className="form-required">*</span>
                    </label>
                    <input
                      id={`pkg-spec-input-${idx}`}
                      type="text"
                      className={`form-input ${errors[`spec_${idx}`] ? 'has-error' : ''}`}
                      placeholder="e.g., Air- Kalahasti Nathar Temple"
                      value={spec}
                      onChange={(e) => handleSpecChange(idx, e.target.value)}
                    />
                    {errors[`spec_${idx}`] && (
                      <span className="form-error-text">{errors[`spec_${idx}`]}</span>
                    )}
                  </div>
                  <div className="event-temple-remove-wrap">
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveSpecRow(idx)}
                      disabled={formData.specifications.length <= 1}
                      title="Remove specification"
                      aria-label={`Remove specification ${idx + 1}`}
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
                    ? 'Update Pooja Package'
                    : 'Save Pooja Package'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
