import { useMemo, useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TempleSearchSelect } from '../components/TempleSearchSelect';
import { DailyPoojaModel } from '../models/DailyPoojaModel';

const createEmptyDailyTemple = () => ({
  templid: '',
  templename: '',
  location: '',
  price: '',
});

export function DailyPoojaFormPage({
  initialDailyPooja,
  categories = [],
  subCategories = [],
  temples = [],
  onSave,
  onCancel,
  onNotify,
}) {
  const isEditing = Boolean(initialDailyPooja);
  const safeTemples = Array.isArray(temples) ? temples : [];

  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState(() => {
    const rawList = Array.isArray(initialDailyPooja?.temples)
      ? initialDailyPooja.temples
      : Array.isArray(initialDailyPooja?.temple)
        ? initialDailyPooja.temple
        : [];

    return {
      categoryid:
        initialDailyPooja?.categoryid !== undefined &&
        initialDailyPooja?.categoryid !== null
          ? String(initialDailyPooja.categoryid)
          : '',
      subcategoryid:
        initialDailyPooja?.subcategoryid !== undefined &&
        initialDailyPooja?.subcategoryid !== null
          ? String(initialDailyPooja.subcategoryid)
          : '',
      poojadate: initialDailyPooja?.poojadate || initialDailyPooja?.date || '',
      temples:
        rawList.length > 0
          ? rawList.map((entry) => {
              const name = entry.templename || entry.temple || '';
              const resolvedId =
                entry.templid ??
                entry.templeid ??
                safeTemples.find(
                  (t) =>
                    (t.templename || t.templeName || '').toLowerCase() ===
                    name.toLowerCase()
                )?.id ??
                '';
              return {
                templid:
                  resolvedId !== undefined && resolvedId !== null
                    ? String(resolvedId)
                    : '',
                templename: name,
                location: entry.location || '',
                price:
                  entry.price !== undefined && entry.price !== null
                    ? String(entry.price)
                    : '',
              };
            })
          : [createEmptyDailyTemple()],
    };
  });
  const [errors, setErrors] = useState({});

  const filteredSubCategories = useMemo(() => {
    if (!formData.categoryid) return [];
    return subCategories.filter(
      (sub) =>
        String(sub.categoryid ?? sub.mainCategoryId) ===
        String(formData.categoryid)
    );
  }, [subCategories, formData.categoryid]);

  const handleCategoryChange = (nextCategoryId) => {
    setFormData((prev) => {
      const stillValidSub = subCategories.some(
        (sub) =>
          String(sub.id) === String(prev.subcategoryid) &&
          String(sub.categoryid ?? sub.mainCategoryId) ===
            String(nextCategoryId)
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

  const handleDateChange = (e) => {
    const { value } = e.target;
    setFormData((prev) => ({ ...prev, poojadate: value }));
    if (errors.poojadate) {
      setErrors((prev) => ({ ...prev, poojadate: '' }));
    }
  };

  const handleSelectTemple = (index, nextTempleId, matchedFromSearch = null) => {
    const matchedTemple =
      matchedFromSearch ||
      safeTemples.find((t) => String(t.id) === String(nextTempleId)) ||
      null;

    setFormData((prev) => ({
      ...prev,
      temples: prev.temples.map((entry, idx) => {
        if (idx !== index) return entry;
        if (!matchedTemple) {
          return { ...entry, templid: nextTempleId };
        }
        return {
          ...entry,
          templid: String(matchedTemple.id),
          templename: matchedTemple.templename || '',
          location: matchedTemple.location || '',
          price:
            entry.price && String(entry.price).trim()
              ? entry.price
              : matchedTemple.price || '',
        };
      }),
    }));

    setErrors((prev) => {
      const next = { ...prev };
      delete next[`temple_${index}_templid`];
      delete next[`temple_${index}_templename`];
      delete next[`temple_${index}_location`];
      delete next[`temple_${index}_price`];
      return next;
    });
  };

  const handleTempleRowChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      temples: prev.temples.map((entry, idx) =>
        idx === index ? { ...entry, [field]: value } : entry
      ),
    }));
    const key = `temple_${index}_${field}`;
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleAddTempleRow = () => {
    setFormData((prev) => ({
      ...prev,
      temples: [...prev.temples, createEmptyDailyTemple()],
    }));
  };

  const handleRemoveTempleRow = (index) => {
    setFormData((prev) => {
      if (prev.temples.length <= 1) return prev;
      return {
        ...prev,
        temples: prev.temples.filter((_, idx) => idx !== index),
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
    if (!formData.poojadate.trim()) {
      nextErrors.poojadate = 'Pooja Date is required.';
    }

    formData.temples.forEach((entry, idx) => {
      if (!isEditing && !entry.templid) {
        nextErrors[`temple_${idx}_templid`] = 'Select a temple.';
      }
      if (!entry.templename.trim()) {
        nextErrors[`temple_${idx}_templename`] = 'Temple Name is required.';
      }
      if (!entry.location.trim()) {
        nextErrors[`temple_${idx}_location`] = 'Location is required.';
      }
      if (!String(entry.price ?? '').trim() || Number(entry.price) <= 0) {
        nextErrors[`temple_${idx}_price`] = 'Enter a valid Price.';
      }
    });
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSaving) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) {
        onNotify('Please complete all required daily pooja fields.', 'error');
      }
      return;
    }

    const dailyModel = new DailyPoojaModel({
      id: initialDailyPooja?.id || null,
      categoryid: Number(formData.categoryid) || formData.categoryid,
      subcategoryid: Number(formData.subcategoryid) || formData.subcategoryid,
      poojadate: formData.poojadate.trim(),
      temples: formData.temples,
    });

    setIsSaving(true);
    try {
      await onSave(dailyModel);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing ? 'Edit Daily Pooja' : 'Add New Daily Pooja'}
          </h2>
          <p className="form-page-sub">
            Poojas &bull; Daily Pooja List Entry Form
          </p>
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

      <section className="panel-card" aria-label="Daily Pooja Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>
              {isEditing
                ? 'Edit Daily Pooja Schedule'
                : 'New Daily Pooja Registration'}
            </span>
            <span className="panel-accent-tag">
              {isEditing ? 'Edit Mode' : 'New Entry'}
            </span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="daily-pooja-category">
                  Main Category <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="daily-pooja-category"
                  value={formData.categoryid}
                  options={categories.map((cat) => ({
                    value: String(cat.id),
                    label: cat.categoryname,
                  }))}
                  onChange={handleCategoryChange}
                  placeholder="Select Main Category"
                  searchPlaceholder="Search category..."
                  hasError={Boolean(errors.categoryid)}
                  allowClear
                  ariaLabel="Main Category"
                />
                {errors.categoryid && (
                  <span className="form-error-text">{errors.categoryid}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="daily-pooja-subcategory">
                  Sub Category <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="daily-pooja-subcategory"
                  value={formData.subcategoryid}
                  options={filteredSubCategories.map((sub) => ({
                    value: String(sub.id),
                    label: sub.subcategoryname,
                  }))}
                  onChange={(nextSubId) => {
                    setFormData((prev) => ({
                      ...prev,
                      subcategoryid: nextSubId,
                    }));
                    if (errors.subcategoryid) {
                      setErrors((prev) => ({ ...prev, subcategoryid: '' }));
                    }
                  }}
                  placeholder={
                    formData.categoryid
                      ? 'Select Sub Category'
                      : 'Select main category first'
                  }
                  searchPlaceholder="Search sub category..."
                  disabled={!formData.categoryid}
                  hasError={Boolean(errors.subcategoryid)}
                  allowClear
                  emptyMessage="No sub categories for selected category"
                  ariaLabel="Sub Category"
                />
                {errors.subcategoryid && (
                  <span className="form-error-text">
                    {errors.subcategoryid}
                  </span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="daily-pooja-date">
                  Pooja Date <span className="form-required">*</span>
                </label>
                <input
                  id="daily-pooja-date"
                  name="poojadate"
                  type="date"
                  className={`form-input ${errors.poojadate ? 'has-error' : ''}`}
                  value={formData.poojadate}
                  onChange={handleDateChange}
                />
                {errors.poojadate && (
                  <span className="form-error-text">{errors.poojadate}</span>
                )}
              </div>
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">
                  Temples ({formData.temples.length})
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

              {formData.temples.map((entry, idx) => (
                <div
                  key={`daily-temple-row-${idx}`}
                  className="assign-temple-card"
                >
                  <div className="assign-temple-card-header">
                    <span className="assign-temple-card-title">
                      Temple #{idx + 1}
                    </span>
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => handleRemoveTempleRow(idx)}
                      disabled={formData.temples.length <= 1}
                      title="Remove temple"
                      aria-label={`Remove temple row ${idx + 1}`}
                    >
                      <TrashIcon className="icon-circle-svg" />
                    </button>
                  </div>

                  <div className="form-grid">
                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`daily-temple-id-${idx}`}
                      >
                        Select Temple{' '}
                        {!isEditing && <span className="form-required">*</span>}
                      </label>
                      <TempleSearchSelect
                        id={`daily-temple-id-${idx}`}
                        value={entry.templid}
                        valueMode="id"
                        selectedLabelFallback={entry.templename}
                        temples={safeTemples}
                        onChange={(nextVal, matchedTemple) =>
                          handleSelectTemple(idx, nextVal, matchedTemple)
                        }
                        placeholder="Select Temple"
                        searchPlaceholder="Type 3+ letters to search temple..."
                        hasError={Boolean(errors[`temple_${idx}_templid`])}
                        allowClear
                        ariaLabel="Select Temple"
                      />
                      {errors[`temple_${idx}_templid`] && (
                        <span className="form-error-text">
                          {errors[`temple_${idx}_templid`]}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`daily-temple-name-${idx}`}
                      >
                        Temple Name <span className="form-required">*</span>
                      </label>
                      <input
                        id={`daily-temple-name-${idx}`}
                        type="text"
                        className={`form-input ${
                          errors[`temple_${idx}_templename`] ? 'has-error' : ''
                        }`}
                        placeholder="e.g., Uchhi Pillaiyar Temple"
                        value={entry.templename}
                        onChange={(e) =>
                          handleTempleRowChange(
                            idx,
                            'templename',
                            e.target.value
                          )
                        }
                      />
                      {errors[`temple_${idx}_templename`] && (
                        <span className="form-error-text">
                          {errors[`temple_${idx}_templename`]}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`daily-temple-location-${idx}`}
                      >
                        Location <span className="form-required">*</span>
                      </label>
                      <input
                        id={`daily-temple-location-${idx}`}
                        type="text"
                        className={`form-input ${
                          errors[`temple_${idx}_location`] ? 'has-error' : ''
                        }`}
                        placeholder="e.g., Trichy"
                        value={entry.location}
                        onChange={(e) =>
                          handleTempleRowChange(idx, 'location', e.target.value)
                        }
                      />
                      {errors[`temple_${idx}_location`] && (
                        <span className="form-error-text">
                          {errors[`temple_${idx}_location`]}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`daily-price-${idx}`}
                      >
                        Price (&#8377;) <span className="form-required">*</span>
                      </label>
                      <input
                        id={`daily-price-${idx}`}
                        type="number"
                        min="1"
                        className={`form-input ${
                          errors[`temple_${idx}_price`] ? 'has-error' : ''
                        }`}
                        placeholder="e.g., 250"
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
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSaving}
              >
                {isSaving
                  ? 'Saving...'
                  : isEditing
                    ? 'Update Daily Pooja'
                    : 'Save Daily Pooja'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
