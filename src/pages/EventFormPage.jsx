import { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { TempleSearchSelect } from '../components/TempleSearchSelect';

const createEmptyTempleEntry = () => ({
  templename: '',
  imageurl: '',
  description: '',
  price: '',
});

export function EventFormPage({ initialEvent, temples, onSave, onCancel, onNotify }) {
  const isEditing = Boolean(initialEvent);

  const [formData, setFormData] = useState(() => ({
    eventname: initialEvent?.eventname || '',
    eventdescription: initialEvent?.eventdescription || '',
    eventdate: initialEvent?.eventdate || '',
    eventprice: initialEvent?.eventprice || '',
    year:
      initialEvent?.year ||
      (initialEvent?.eventdate ? initialEvent.eventdate.slice(0, 4) : ''),
    eventtemple:
      Array.isArray(initialEvent?.eventtemple) && initialEvent.eventtemple.length > 0
        ? initialEvent.eventtemple.map((entry) => ({
            templename: entry.templename || '',
            imageurl: entry.imageurl || '',
            description: entry.description || '',
            price: entry.price || '',
          }))
        : [createEmptyTempleEntry()],
  }));
  const [errors, setErrors] = useState({});

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'eventdate' && value.length >= 4 && !prev.year) {
        next.year = value.slice(0, 4);
      }
      return next;
    });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (name === 'eventdate' && errors.year) {
      setErrors((prev) => ({ ...prev, year: '' }));
    }
  };

  const handleTempleRowChange = (index, field, value, matchedFromSearch = null) => {
    setFormData((prev) => ({
      ...prev,
      eventtemple: prev.eventtemple.map((entry, idx) => {
        if (idx !== index) return entry;
        const updated = { ...entry, [field]: value };
        if (field === 'templename' && value && !entry.price.toString().trim()) {
          const matched =
            matchedFromSearch ||
            temples.find(
              (temple) =>
                (temple.templeName || temple.templename || '').toLowerCase() ===
                value.toLowerCase()
            );
          if (matched?.price) updated.price = matched.price;
        }
        return updated;
      }),
    }));
    const errorKeys = [`temple_${index}_${field}`];
    if (field === 'templename') errorKeys.push(`temple_${index}_price`);
    if (errorKeys.some((key) => errors[key])) {
      setErrors((prev) => ({
        ...prev,
        ...Object.fromEntries(errorKeys.map((key) => [key, ''])),
      }));
    }
  };

  const handleAddTempleRow = () => {
    setFormData((prev) => ({
      ...prev,
      eventtemple: [...prev.eventtemple, createEmptyTempleEntry()],
    }));
  };

  const handleRemoveTempleRow = (index) => {
    setFormData((prev) => {
      if (prev.eventtemple.length <= 1) return prev;
      return {
        ...prev,
        eventtemple: prev.eventtemple.filter((_, idx) => idx !== index),
      };
    });
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.eventname.trim()) nextErrors.eventname = 'Event Name is required.';
    if (!formData.eventdate.trim()) nextErrors.eventdate = 'Event Date is required.';
    const eventPrice = Number(formData.eventprice);
    if (!String(formData.eventprice || '').trim() || !Number.isFinite(eventPrice) || eventPrice <= 0) {
      nextErrors.eventprice = 'Enter a valid event price.';
    }
    if (!/^\d{4}$/.test(formData.year.toString().trim())) {
      nextErrors.year = 'Enter a valid 4-digit year (e.g., 2026).';
    }
    if (!formData.eventdescription.trim()) {
      nextErrors.eventdescription = 'Event Description is required.';
    }
    formData.eventtemple.forEach((entry, idx) => {
      if (!entry.templename.trim()) {
        nextErrors[`temple_${idx}_templename`] = 'Temple Name is required.';
      }
      if (!entry.description.trim()) {
        nextErrors[`temple_${idx}_description`] = 'Description is required.';
      }
      const templePrice = Number(entry.price);
      if (!entry.price.toString().trim() || !Number.isFinite(templePrice) || templePrice <= 0) {
        nextErrors[`temple_${idx}_price`] = 'Enter a valid temple price.';
      }
    });
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please complete all required event fields.', 'error');
      return;
    }

    onSave({
      id: initialEvent?.id || null,
      eventname: formData.eventname.trim(),
      eventdescription: formData.eventdescription.trim(),
      eventdate: formData.eventdate.trim(),
      eventprice: formData.eventprice.toString().trim(),
      year: formData.year.toString().trim(),
      eventtemple: formData.eventtemple.map((entry) => ({
        templename: entry.templename.trim(),
        imageurl: entry.imageurl.trim(),
        description: entry.description.trim(),
        price: entry.price.toString().trim(),
      })),
    });
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Event' : 'Add New Event'}
          </h2>
          <p className="form-page-sub">Events Schedule &bull; Official Event Entry Form</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
          <ArrowLeftIcon className="icon-circle-svg" />
          <span>Back to List</span>
        </button>
      </div>

      <section className="panel-card" aria-label="Event Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>{isEditing ? 'Edit Event Details' : 'New Event Registration'}</span>
            <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="event-name">
                  Event Name <span className="form-required">*</span>
                </label>
                <input
                  id="event-name"
                  name="eventname"
                  type="text"
                  className={`form-input ${errors.eventname ? 'has-error' : ''}`}
                  placeholder="e.g., Maha Shivaratri Special Pooja"
                  value={formData.eventname}
                  onChange={handleFieldChange}
                />
                {errors.eventname && (
                  <span className="form-error-text">{errors.eventname}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="event-date">
                  Event Date <span className="form-required">*</span>
                </label>
                <input
                  id="event-date"
                  name="eventdate"
                  type="date"
                  className={`form-input ${errors.eventdate ? 'has-error' : ''}`}
                  value={formData.eventdate}
                  onChange={handleFieldChange}
                />
                {errors.eventdate && (
                  <span className="form-error-text">{errors.eventdate}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="event-year">
                  Year <span className="form-required">*</span>
                </label>
                <input
                  id="event-year"
                  name="year"
                  type="number"
                  min="1900"
                  max="2100"
                  className={`form-input ${errors.year ? 'has-error' : ''}`}
                  placeholder="e.g., 2026"
                  value={formData.year}
                  onChange={handleFieldChange}
                />
                {errors.year && <span className="form-error-text">{errors.year}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="event-price">
                  Event Price (&#8377;) <span className="form-required">*</span>
                </label>
                <input
                  id="event-price"
                  name="eventprice"
                  type="number"
                  min="1"
                  className={`form-input ${errors.eventprice ? 'has-error' : ''}`}
                  placeholder="e.g., 2500"
                  value={formData.eventprice}
                  onChange={handleFieldChange}
                />
                {errors.eventprice && (
                  <span className="form-error-text">{errors.eventprice}</span>
                )}
              </div>

              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="event-description">
                  Event Description <span className="form-required">*</span>
                </label>
                <textarea
                  id="event-description"
                  name="eventdescription"
                  rows="2"
                  className={`form-textarea ${errors.eventdescription ? 'has-error' : ''}`}
                  placeholder="Enter event details and significance"
                  value={formData.eventdescription}
                  onChange={handleFieldChange}
                />
                {errors.eventdescription && (
                  <span className="form-error-text">{errors.eventdescription}</span>
                )}
              </div>
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">
                  Event Temples ({formData.eventtemple.length})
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

              {formData.eventtemple.map((entry, idx) => (
                <div key={`temple-row-${idx}`} className="event-temple-row">
                  <div className="form-field">
                    <label className="form-label" htmlFor={`event-templename-${idx}`}>
                      Temple Name <span className="form-required">*</span>
                    </label>
                    <TempleSearchSelect
                      id={`event-templename-${idx}`}
                      value={entry.templename}
                      valueMode="name"
                      temples={temples}
                      onChange={(nextVal, matchedTemple) =>
                        handleTempleRowChange(idx, 'templename', nextVal, matchedTemple)
                      }
                      placeholder="Select or search temple"
                      searchPlaceholder="Type 3+ letters to search temple..."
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
                    <label className="form-label" htmlFor={`event-templeimage-${idx}`}>
                      Image URL
                    </label>
                    <input
                      id={`event-templeimage-${idx}`}
                      type="url"
                      className="form-input"
                      placeholder="https://example.com/temple.jpg"
                      value={entry.imageurl}
                      onChange={(e) =>
                        handleTempleRowChange(idx, 'imageurl', e.target.value)
                      }
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`event-templedesc-${idx}`}>
                      Description <span className="form-required">*</span>
                    </label>
                    <input
                      id={`event-templedesc-${idx}`}
                      type="text"
                      className={`form-input ${
                        errors[`temple_${idx}_description`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., Special Abhishekam & Aarti"
                      value={entry.description}
                      onChange={(e) =>
                        handleTempleRowChange(idx, 'description', e.target.value)
                      }
                    />
                    {errors[`temple_${idx}_description`] && (
                      <span className="form-error-text">
                        {errors[`temple_${idx}_description`]}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor={`event-templeprice-${idx}`}>
                      Temple Price (&#8377;) <span className="form-required">*</span>
                    </label>
                    <input
                      id={`event-templeprice-${idx}`}
                      type="number"
                      min="1"
                      className={`form-input ${
                        errors[`temple_${idx}_price`] ? 'has-error' : ''
                      }`}
                      placeholder="e.g., 1000"
                      value={entry.price}
                      onChange={(e) =>
                        handleTempleRowChange(idx, 'price', e.target.value)
                      }
                    />
                    {errors[`temple_${idx}_price`] && (
                      <span className="form-error-text">
                        {errors[`temple_${idx}_price`]}
                      </span>
                    )}
                  </div>

                  <div className="event-temple-remove-wrap">
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveTempleRow(idx)}
                      disabled={formData.eventtemple.length <= 1}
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
                {isEditing ? 'Update Event' : 'Save Event'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
