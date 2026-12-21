import { useState } from 'react';
import { ArrowLeftIcon } from '../components/Icons';

const MAX_IMAGE_SIZE_BYTES = 1024 * 1024;

export function SolarLampFormPage({
  initialSolarLamp,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialSolarLamp);

  const [formData, setFormData] = useState(() => ({
    name: initialSolarLamp?.name || '',
    price: initialSolarLamp?.price || '',
    image: initialSolarLamp?.image || '',
    specifications: initialSolarLamp?.specifications || '',
  }));
  const [errors, setErrors] = useState({});

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageUpload = (e) => {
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
      setFormData((prev) => ({ ...prev, image: reader.result }));
      if (errors.image) {
        setErrors((prev) => ({ ...prev, image: '' }));
      }
    };
    reader.onerror = () => {
      if (onNotify) onNotify('Unable to read the selected image.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = 'Solar Lamp Name is required.';
    }
    if (!formData.price.toString().trim() || Number(formData.price) <= 0) {
      nextErrors.price = 'Enter a valid Price.';
    }
    if (!formData.image.trim()) {
      nextErrors.image = 'Solar Lamp Image is required.';
    }
    if (!formData.specifications.trim()) {
      nextErrors.specifications = 'Specifications are required.';
    }
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required solar lamp fields.', 'error');
      return;
    }

    onSave({
      id: initialSolarLamp?.id || null,
      name: formData.name.trim(),
      price: formData.price.toString().trim(),
      image: formData.image.trim(),
      specifications: formData.specifications.trim(),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Solar Lamp' : 'Add New Solar Lamp'}
          </h2>
          <p className="form-page-sub">Shopping &bull; Solar Lamps Catalog Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Solar Lamp Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Solar Lamp Details' : 'New Solar Lamp Entry'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="solar-lamp-name">
                  Name <span className="form-required">*</span>
                </label>
                <input
                  id="solar-lamp-name"
                  name="name"
                  type="text"
                  className={`form-input ${errors.name ? 'has-error' : ''}`}
                  placeholder="e.g., Solar Brass Kamakshi Deepam"
                  value={formData.name}
                  onChange={handleFieldChange}
                />
                {errors.name && <span className="form-error-text">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="solar-lamp-price">
                  Price (&#8377;) <span className="form-required">*</span>
                </label>
                <input
                  id="solar-lamp-price"
                  name="price"
                  type="number"
                  min="1"
                  className={`form-input ${errors.price ? 'has-error' : ''}`}
                  placeholder="e.g., 1499"
                  value={formData.price}
                  onChange={handleFieldChange}
                />
                {errors.price && <span className="form-error-text">{errors.price}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="solar-lamp-file">
                  Upload Image (max 1 MB) <span className="form-required">*</span>
                </label>
                <input
                  id="solar-lamp-file"
                  type="file"
                  accept="image/*"
                  className={`form-input ${errors.image ? 'has-error' : ''}`}
                  onChange={handleImageUpload}
                />
                {errors.image && <span className="form-error-text">{errors.image}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="solar-lamp-url">
                  Or Image URL
                </label>
                <input
                  id="solar-lamp-url"
                  name="image"
                  type="url"
                  className={`form-input ${errors.image ? 'has-error' : ''}`}
                  placeholder="https://example.com/solar-lamp.jpg"
                  value={formData.image}
                  onChange={handleFieldChange}
                />
              </div>

              {formData.image && (
                <div className="form-field form-field-full">
                  <div className="support-payment-pending">
                    <img src={formData.image} alt={formData.name || 'Solar Lamp preview'} />
                    <span>Solar Lamp Image Preview</span>
                  </div>
                </div>
              )}

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="solar-lamp-specs">
                  Specifications <span className="form-required">*</span>
                </label>
                <textarea
                  id="solar-lamp-specs"
                  name="specifications"
                  rows="3"
                  className={`form-textarea ${errors.specifications ? 'has-error' : ''}`}
                  placeholder="e.g., 2W Mono Solar Panel, 1200mAh LiFePO4 Battery, Warm White LED, Brass Finish"
                  value={formData.specifications}
                  onChange={handleFieldChange}
                />
                {errors.specifications && (
                  <span className="form-error-text">{errors.specifications}</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Solar Lamp' : 'Save Solar Lamp'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
