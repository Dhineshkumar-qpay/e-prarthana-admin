import { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TempleSearchSelect } from '../components/TempleSearchSelect';
import { FESTIVAL_DAYS } from '../data/initialData';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const createEmptyTemple = () => ({
  templename: '',
  diety: '',
  price: '',
});

export function FastingDayFormPage({
  initialFastingDay,
  temples,
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialFastingDay);
  const [formData, setFormData] = useState(() => ({
    name: initialFastingDay?.name || '',
    fastingday: initialFastingDay?.fastingday || '',
    fastingdate: initialFastingDay?.fastingdate || '',
    fastingmonth: initialFastingDay?.fastingmonth || '',
    temples:
      Array.isArray(initialFastingDay?.temples) && initialFastingDay.temples.length > 0
        ? initialFastingDay.temples.map((temple) => ({
            templename:
              typeof temple === 'string' ? temple : temple.templename || temple.temple || '',
            diety: typeof temple === 'string' ? '' : temple.diety || temple.deity || '',
            price: typeof temple === 'string' ? '' : temple.price || '',
          }))
        : [createEmptyTemple()],
  }));
  const [errors, setErrors] = useState({});

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleTempleChange = (index, field, value, matchedFromSearch = null) => {
    setFormData((prev) => ({
      ...prev,
      temples: prev.temples.map((temple, templeIndex) => {
        if (templeIndex !== index) return temple;
        const updated = { ...temple, [field]: value };
        if (field === 'templename' && value) {
          const matched =
            matchedFromSearch ||
            temples.find(
              (item) =>
                (item.templeName || item.templename || '').toLowerCase() ===
                value.toLowerCase()
            );
          if (matched) {
            const deityVal = matched.mainDeity || matched.maindiety || '';
            if (!temple.diety.trim() && deityVal) {
              updated.diety = deityVal;
            }
            if (!temple.price.toString().trim() && matched.price) {
              updated.price = matched.price;
            }
          }
        }
        return updated;
      }),
    }));
    setErrors((prev) => {
      const nextErrors = { ...prev, [`temples_${index}_${field}`]: '', temples: '' };
      if (field === 'templename') {
        nextErrors[`temples_${index}_diety`] = '';
        nextErrors[`temples_${index}_price`] = '';
      }
      return nextErrors;
    });
  };

  const handleAddTemple = () => {
    setFormData((prev) => ({ ...prev, temples: [...prev.temples, createEmptyTemple()] }));
  };

  const handleRemoveTemple = (index) => {
    setFormData((prev) => ({
      ...prev,
      temples: prev.temples.filter((_, templeIndex) => templeIndex !== index),
    }));
    setErrors((prev) =>
      Object.fromEntries(
        Object.entries(prev).filter(
          ([field]) => field !== 'temples' && !field.startsWith('temples_')
        )
      )
    );
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) nextErrors.name = 'Name is required.';
    if (!formData.fastingday) nextErrors.fastingday = 'Fasting day is required.';

    if (!formData.fastingmonth) nextErrors.fastingmonth = 'Fasting month is required.';
    if (formData.temples.length === 0) {
      nextErrors.temples = 'Add at least one temple.';
    }

    const selectedTemples = new Set();
    formData.temples.forEach((temple, index) => {
      const normalizedTemple = temple.templename.trim().toLowerCase();
      if (!normalizedTemple) {
        nextErrors[`temples_${index}_templename`] = 'Temple name is required.';
      } else if (selectedTemples.has(normalizedTemple)) {
        nextErrors[`temples_${index}_templename`] = 'This temple is already selected.';
      }
      if (normalizedTemple) selectedTemples.add(normalizedTemple);
      if (!temple.diety.trim()) {
        nextErrors[`temples_${index}_diety`] = 'Deity is required.';
      }
      const templePrice = Number(temple.price);
      if (!temple.price.toString().trim() || !Number.isFinite(templePrice) || templePrice <= 0) {
        nextErrors[`temples_${index}_price`] = 'Enter a valid price.';
      }
    });

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required fasting day fields.', 'error');
      return;
    }

    onSave({
      id: initialFastingDay?.id || null,
      name: formData.name.trim(),
      fastingday: formData.fastingday,
      fastingdate: formData.fastingdate,
      fastingmonth: formData.fastingmonth,
      temples: formData.temples.map((temple) => ({
        templename: temple.templename.trim(),
        diety: temple.diety.trim(),
        price: temple.price.toString().trim(),
      })),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Fasting Day' : 'Add Fasting Day'}
          </h2>
          <p className="form-page-sub">Poojas &bull; Fasting Day Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Fasting Day Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Fasting Day Details' : 'New Fasting Day'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>
        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="fasting-day-name">
                  Name <span className="form-required">*</span>
                </label>
                <input
                  id="fasting-day-name"
                  name="name"
                  type="text"
                  className={`form-input ${errors.name ? 'has-error' : ''}`}
                  placeholder="e.g., Ekadashi"
                  value={formData.name}
                  onChange={handleFieldChange}
                />
                {errors.name && <span className="form-error-text">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="fasting-day-weekday">
                  Fasting Day <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="fasting-day-weekday"
                  value={formData.fastingday}
                  options={FESTIVAL_DAYS}
                  onChange={(value) =>
                    handleFieldChange({ target: { name: 'fastingday', value } })
                  }
                  placeholder="Select day"
                  searchPlaceholder="Search days..."
                  hasError={Boolean(errors.fastingday)}
                  ariaLabel="Fasting Day"
                />
                {errors.fastingday && (
                  <span className="form-error-text">{errors.fastingday}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="fasting-day-date">
                  Fasting Date <span className="form-required">*</span>
                </label>
                <input
                  id="fasting-day-date"
                  name="fastingdate"
                  type="date"
                  className={`form-input ${errors.fastingdate ? 'has-error' : ''}`}
                  placeholder="Select date"
                  value={formData.fastingdate}
                  onChange={handleFieldChange}
                />
                {errors.fastingdate && (
                  <span className="form-error-text">{errors.fastingdate}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="fasting-day-month">
                  Fasting Month <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="fasting-day-month"
                  value={formData.fastingmonth}
                  options={MONTHS}
                  onChange={(value) =>
                    handleFieldChange({ target: { name: 'fastingmonth', value } })
                  }
                  placeholder="Select month"
                  searchPlaceholder="Search months..."
                  hasError={Boolean(errors.fastingmonth)}
                  ariaLabel="Fasting Month"
                />
                {errors.fastingmonth && (
                  <span className="form-error-text">{errors.fastingmonth}</span>
                )}
              </div>
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">Temples ({formData.temples.length})</span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleAddTemple}
                >
                  <PlusIcon className="icon-circle-svg" />
                  <span>Add Temple</span>
                </button>
              </div>
              {formData.temples.map((temple, index) => (
                <div key={`fasting-temple-${index}`} className="event-temple-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor={`fasting-temple-${index}`}>
                      Temple <span className="form-required">*</span>
                    </label>
                    <TempleSearchSelect
                      id={`fasting-temple-${index}`}
                      value={temple.templename}
                      valueMode="name"
                      temples={temples}
                      onChange={(value, matchedTemple) =>
                        handleTempleChange(index, 'templename', value, matchedTemple)
                      }
                      placeholder="Select or search temple"
                      searchPlaceholder="Type 3+ letters to search temple..."
                      hasError={Boolean(errors[`temples_${index}_templename`])}
                      allowClear
                      allowCustom
                      ariaLabel={`Temple ${index + 1}`}
                    />
                    {errors[`temples_${index}_templename`] && (
                      <span className="form-error-text">
                        {errors[`temples_${index}_templename`]}
                      </span>
                    )}
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor={`fasting-diety-${index}`}>
                      Deity <span className="form-required">*</span>
                    </label>
                    <input
                      id={`fasting-diety-${index}`}
                      type="text"
                      className={`form-input ${
                        errors[`temples_${index}_diety`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., Lord Shiva"
                      value={temple.diety}
                      onChange={(event) =>
                        handleTempleChange(index, 'diety', event.target.value)
                      }
                    />
                    {errors[`temples_${index}_diety`] && (
                      <span className="form-error-text">
                        {errors[`temples_${index}_diety`]}
                      </span>
                    )}
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor={`fasting-price-${index}`}>
                      Price (&#8377;) <span className="form-required">*</span>
                    </label>
                    <input
                      id={`fasting-price-${index}`}
                      type="number"
                      min="1"
                      className={`form-input ${
                        errors[`temples_${index}_price`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., 750"
                      value={temple.price}
                      onChange={(event) =>
                        handleTempleChange(index, 'price', event.target.value)
                      }
                    />
                    {errors[`temples_${index}_price`] && (
                      <span className="form-error-text">
                        {errors[`temples_${index}_price`]}
                      </span>
                    )}
                  </div>
                  <div className="event-temple-remove-wrap">
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveTemple(index)}
                      disabled={formData.temples.length <= 1}
                      title="Remove temple"
                      aria-label={`Remove temple ${index + 1}`}
                    >
                      <TrashIcon className="icon-circle-svg" />
                    </button>
                  </div>
                </div>
              ))}
              {errors.temples && <span className="form-error-text">{errors.temples}</span>}
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onCancel}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Fasting Day' : 'Save Fasting Day'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
