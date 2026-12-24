import { useMemo, useState } from 'react';
import {
  ArrowLeftIcon,
  EditIcon,
  PlusIcon,
  TrashIcon,
} from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { TempleSearchSelect } from '../components/TempleSearchSelect';
import {
  AssignPoojaTempleBulkModel,
  AssignPoojaTempleModel,
} from '../models/AssignPoojaTempleModel';

const POOJA_TYPE_OPTIONS = [
  { value: '', label: 'All Pooja Types' },
  { value: 'package', label: 'Pooja Packages (package)' },
  { value: 'specific', label: 'Specific Poojas (specific)' },
  { value: 'star_rasi', label: 'Star/Raasi Pooja (star_rasi)' },
  { value: 'monthly', label: 'Monthly Pooja (monthly)' },
];

const createEmptyTempleAssignment = () => ({
  templeid: '',
  templename: '',
  thumbnailimage: '',
  description: '',
  location: '',
  diety: '',
  price: '',
  poojadate: '',
});

export function AssignPoojaTempleFormPage({
  initialAssignment,
  defaultPooja = null,
  defaultPoojaId = '',
  defaultPoojaType = '',
  lockPoojaSelection = false,
  allPoojas = [],
  temples = [],
  existingTemples = null,
  existingTemplesLoading = false,
  onDeleteExistingTemple,
  onSaveBulk,
  onUpdateSingle,
  onCancel,
  onNotify,
}) {
  const [editingExistingRow, setEditingExistingRow] = useState(null);
  const activeAssignment = initialAssignment || editingExistingRow;
  const isEditing = Boolean(activeAssignment);
  const isPoojaLocked = Boolean(lockPoojaSelection);
  const safePoojas = Array.isArray(allPoojas) ? allPoojas : [];

  const resolvedDefaultType = defaultPooja?.poojatype
    ? String(defaultPooja.poojatype).toLowerCase()
    : defaultPoojaType
      ? String(defaultPoojaType).toLowerCase()
      : '';

  const [isSaving, setIsSaving] = useState(false);
  const [selectedType, setSelectedType] = useState(() => resolvedDefaultType);
  const [poojaid, setPoojaid] = useState(() => {
    if (
      initialAssignment?.poojaid !== undefined &&
      initialAssignment?.poojaid !== null
    ) {
      return String(initialAssignment.poojaid);
    }
    if (defaultPooja?.id !== undefined && defaultPooja?.id !== null) {
      return String(defaultPooja.id);
    }
    return defaultPoojaId ? String(defaultPoojaId) : '';
  });

  const [templeRows, setTempleRows] = useState(() => {
    if (initialAssignment) {
      return [
        {
          templeid:
            initialAssignment.templeid !== undefined &&
            initialAssignment.templeid !== null
              ? String(initialAssignment.templeid)
              : '',
          templename: initialAssignment.templename || '',
          thumbnailimage: initialAssignment.thumbnailimage || '',
          description: initialAssignment.description || '',
          location: initialAssignment.location || '',
          diety: initialAssignment.diety || '',
          price:
            initialAssignment.price !== undefined &&
            initialAssignment.price !== null
              ? String(initialAssignment.price)
              : '',
          poojadate: initialAssignment.poojadate || '',
        },
      ];
    }
    return [createEmptyTempleAssignment()];
  });

  const [errors, setErrors] = useState({});

  const visiblePoojas = useMemo(() => {
    const baseList = Array.isArray(allPoojas) ? [...allPoojas] : [];
    if (
      defaultPooja &&
      defaultPooja.id !== undefined &&
      defaultPooja.id !== null &&
      !baseList.some((p) => String(p.id) === String(defaultPooja.id))
    ) {
      baseList.unshift(defaultPooja);
    }
    if (!selectedType) return baseList;
    return baseList.filter(
      (pooja) =>
        String(pooja.poojatype || '').toLowerCase() === selectedType
    );
  }, [allPoojas, defaultPooja, selectedType]);

  const handleSelectTemple = (rowIndex, nextTempleId, matchedFromSearch = null) => {
    const safeTemples = Array.isArray(temples) ? temples : [];
    const matchedTemple =
      matchedFromSearch ||
      safeTemples.find((t) => String(t.id) === String(nextTempleId)) ||
      null;

    setTempleRows((prev) =>
      prev.map((row, idx) => {
        if (idx !== rowIndex) return row;
        if (!matchedTemple) {
          return { ...row, templeid: nextTempleId };
        }
        return {
          ...row,
          templeid: String(matchedTemple.id),
          templename: matchedTemple.templename || '',
          thumbnailimage: matchedTemple.thumbnailimage || '',
          location: matchedTemple.location || '',
          diety: matchedTemple.maindiety || '',
          price:
            row.price && String(row.price).trim()
              ? row.price
              : matchedTemple.price || '',
          description:
            row.description && row.description.trim()
              ? row.description
              : `Special pooja at ${matchedTemple.templename}`,
        };
      })
    );

    setErrors((prev) => {
      const next = { ...prev };
      delete next[`row_${rowIndex}_templeid`];
      delete next[`row_${rowIndex}_templename`];
      delete next[`row_${rowIndex}_location`];
      delete next[`row_${rowIndex}_diety`];
      return next;
    });
  };

  const handleRowFieldChange = (rowIndex, field, value) => {
    setTempleRows((prev) =>
      prev.map((row, idx) => (idx === rowIndex ? { ...row, [field]: value } : row))
    );
    const key = `row_${rowIndex}_${field}`;
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleAddRow = () => {
    setTempleRows((prev) => [...prev, createEmptyTempleAssignment()]);
  };

  const handleRemoveRow = (rowIndex) => {
    setTempleRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, idx) => idx !== rowIndex);
    });
  };

  const handleStartEditExisting = (item) => {
    setEditingExistingRow(item);
    setTempleRows([
      {
        templeid:
          item.templeid !== undefined && item.templeid !== null
            ? String(item.templeid)
            : '',
        templename: item.templename || '',
        thumbnailimage: item.thumbnailimage || '',
        description: item.description || '',
        location: item.location || '',
        diety: item.diety || '',
        price:
          item.price !== undefined && item.price !== null
            ? String(item.price)
            : '',
        poojadate: item.poojadate || '',
      },
    ]);
    setErrors({});
  };

  const handleCancelEditExisting = () => {
    setEditingExistingRow(null);
    setTempleRows([createEmptyTempleAssignment()]);
    setErrors({});
  };

  const validate = () => {
    const nextErrors = {};
    if (!poojaid) {
      nextErrors.poojaid = 'Select a pooja.';
    }

    templeRows.forEach((row, idx) => {
      if (!row.templeid) {
        nextErrors[`row_${idx}_templeid`] = 'Select a temple.';
      }
      if (!row.templename.trim()) {
        nextErrors[`row_${idx}_templename`] = 'Temple Name is required.';
      }
      if (!row.diety.trim()) {
        nextErrors[`row_${idx}_diety`] = 'Deity is required.';
      }
      if (!row.location.trim()) {
        nextErrors[`row_${idx}_location`] = 'Location is required.';
      }
      if (!row.description.trim()) {
        nextErrors[`row_${idx}_description`] = 'Description is required.';
      }
      if (
        String(row.price || '').trim() !== '' &&
        Number(row.price) < 0
      ) {
        nextErrors[`row_${idx}_price`] = 'Price cannot be negative.';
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
        onNotify(
          'Please complete all required pooja temple assignment fields.',
          'error'
        );
      }
      return;
    }

    setIsSaving(true);
    try {
      if (isEditing) {
        const row = templeRows[0];
        const updateModel = new AssignPoojaTempleModel({
          id: activeAssignment.id,
          poojaid: Number(poojaid) || poojaid,
          templeid: Number(row.templeid) || row.templeid,
          templename: row.templename.trim(),
          description: row.description.trim(),
          location: row.location.trim(),
          diety: row.diety.trim(),
          price: String(row.price ?? '').trim(),
          poojadate: String(row.poojadate ?? '').trim(),
        });
        await onUpdateSingle(updateModel);
        if (editingExistingRow) {
          handleCancelEditExisting();
        }
        return;
      }

      const bulkModel = new AssignPoojaTempleBulkModel({
        poojaid: Number(poojaid) || poojaid,
        temples: templeRows,
      });
      await onSaveBulk(bulkModel);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page-content">
      <div className="form-page-bar">
        <div>
          <h2 className="form-page-heading">
            {isEditing
              ? 'Edit Assigned Pooja Temple'
              : 'Assign Temples to Pooja'}
          </h2>
          <p className="form-page-sub">
            Poojas &bull; Assign Pooja Temple Form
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

      {Array.isArray(existingTemples) && (
        <section
          className="table-card-surface"
          aria-label="Assigned Temples for Selected Pooja"
        >
          <div className="panel-card-header">
            <h3 className="panel-card-title">
              <span>
                Assigned Temples ({existingTemples.length})
              </span>
              {defaultPooja?.poojaname && (
                <span className="panel-accent-tag">
                  {defaultPooja.poojaname}
                </span>
              )}
            </h3>
          </div>

          <div className="table-scroll">
            {existingTemplesLoading ? (
              <div className="empty-state">
                <p className="empty-state-title">Loading Assigned Temples...</p>
                <p>Fetching mapped temples from the server.</p>
              </div>
            ) : existingTemples.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state-title">No Assigned Temples Found</p>
                <p>Use the form below to assign temples to this pooja.</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="table-sno-col">S.No</th>
                    <th>Actions</th>
                    <th>Temple Name</th>
                    <th>Deity &amp; Location</th>
                    <th>Description</th>
                    <th>Price</th>
                    <th>Pooja Date</th>
                  </tr>
                </thead>
                <tbody>
                  {existingTemples.map((item, idx) => (
                    <tr key={item.id || `${item.templeid}-${idx}`}>
                      <td className="table-sno-col">{idx + 1}</td>
                      <td>
                        <div className="table-actions">
                          {onUpdateSingle && (
                            <button
                              type="button"
                              className="icon-circle-btn"
                              onClick={() => handleStartEditExisting(item)}
                              title="Edit assigned temple"
                              aria-label={`Edit ${item.templename}`}
                            >
                              <EditIcon className="icon-circle-svg" />
                            </button>
                          )}
                          {onDeleteExistingTemple && (
                            <button
                              type="button"
                              className="icon-circle-btn is-danger"
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `Are you sure you want to delete "${item.templename}"?`
                                  )
                                ) {
                                  onDeleteExistingTemple(
                                    item.id,
                                    item.templename
                                  );
                                }
                              }}
                              title="Delete assigned temple"
                              aria-label={`Delete ${item.templename}`}
                            >
                              <TrashIcon className="icon-circle-svg" />
                            </button>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="table-primary-cell">
                          {item.templename || '—'}
                        </div>
                      </td>
                      <td>
                        <div>{item.diety || '—'}</div>
                        <div className="table-sub-text">
                          {item.location || '—'}
                        </div>
                      </td>
                      <td>
                        <div className="table-cell-clamp">
                          {item.description || '—'}
                        </div>
                      </td>
                      <td className="price-tag">
                        {item.price ? `₹${item.price}` : '—'}
                      </td>
                      <td>
                        {item.poojadate ? (
                          <span className="status-pill-outline is-amber">
                            {item.poojadate}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      <section className="panel-card" aria-label="Assign Pooja Temple Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <span>
              {isEditing
                ? 'Update Assigned Pooja Temple'
                : 'Bulk Assign Pooja Temples'}
            </span>
            <span className="panel-accent-tag">
              {isEditing ? 'Edit Mode' : 'Bulk Upload'}
            </span>
          </h3>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="assign-form-type">
                  Filter by Pooja Type
                </label>
                <SearchableSelect
                  id="assign-form-type"
                  value={
                    isPoojaLocked
                      ? resolvedDefaultType || selectedType
                      : selectedType
                  }
                  options={POOJA_TYPE_OPTIONS}
                  onChange={(nextType) => {
                    if (isPoojaLocked) return;
                    setSelectedType(nextType);
                    if (
                      nextType &&
                      poojaid &&
                      !safePoojas.some(
                        (p) =>
                          String(p.id) === String(poojaid) &&
                          String(p.poojatype || '').toLowerCase() === nextType
                      )
                    ) {
                      setPoojaid('');
                    }
                  }}
                  placeholder="All Pooja Types"
                  searchPlaceholder="Search pooja type..."
                  disabled={isPoojaLocked}
                  hideChevron={isPoojaLocked}
                  ariaLabel="Filter by Pooja Type"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="assign-pooja-select">
                  Select Pooja <span className="form-required">*</span>
                </label>
                <SearchableSelect
                  id="assign-pooja-select"
                  value={poojaid}
                  selectedLabel={
                    defaultPooja
                      ? `${defaultPooja.poojaname || ''}${defaultPooja.poojatype ? ` (${defaultPooja.poojatype})` : ''}`
                      : ''
                  }
                  options={visiblePoojas.map((pooja) => ({
                    value: String(pooja.id),
                    label: `${pooja.poojaname || ''} (${pooja.poojatype || ''})`,
                  }))}
                  onChange={(nextId) => {
                    if (isPoojaLocked) return;
                    setPoojaid(nextId);
                    if (errors.poojaid) {
                      setErrors((prev) => ({ ...prev, poojaid: '' }));
                    }
                  }}
                  placeholder="Select Pooja"
                  searchPlaceholder="Search pooja..."
                  hasError={Boolean(errors.poojaid)}
                  disabled={isPoojaLocked}
                  hideChevron={isPoojaLocked}
                  allowClear={!isPoojaLocked}
                  ariaLabel="Select Pooja"
                />
                {errors.poojaid && (
                  <span className="form-error-text">{errors.poojaid}</span>
                )}
              </div>
            </div>

            <div className="event-temples-section">
              <div className="event-temples-header">
                <span className="event-temples-title">
                  {isEditing
                    ? 'Temple Details'
                    : `Assigned Temples (${templeRows.length})`}
                </span>
                {!isEditing && (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={handleAddRow}
                  >
                    <PlusIcon className="icon-circle-svg" />
                    <span>Add Temple</span>
                  </button>
                )}
              </div>

              {templeRows.map((row, idx) => (
                <div
                  key={`assign-temple-${idx}`}
                  className="assign-temple-card"
                >
                  <div className="assign-temple-card-header">
                    <span className="assign-temple-card-title">
                      Temple #{idx + 1}
                    </span>
                    {!isEditing && (
                      <button
                        type="button"
                        className="icon-circle-btn is-danger"
                        onClick={() => handleRemoveRow(idx)}
                        disabled={templeRows.length <= 1}
                        title="Remove temple"
                        aria-label={`Remove temple ${idx + 1}`}
                      >
                        <TrashIcon className="icon-circle-svg" />
                      </button>
                    )}
                  </div>

                  <div className="form-grid">
                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`assign-temple-id-${idx}`}
                      >
                        Select Temple <span className="form-required">*</span>
                      </label>
                      <TempleSearchSelect
                        id={`assign-temple-id-${idx}`}
                        value={row.templeid}
                        valueMode="id"
                        selectedLabelFallback={row.templename}
                        temples={temples}
                        onChange={(nextTempleId, matchedTemple) =>
                          handleSelectTemple(idx, nextTempleId, matchedTemple)
                        }
                        placeholder="Select Temple"
                        searchPlaceholder="Type 3+ letters to search temple..."
                        hasError={Boolean(errors[`row_${idx}_templeid`])}
                        allowClear
                        ariaLabel="Select Temple"
                      />
                      {errors[`row_${idx}_templeid`] && (
                        <span className="form-error-text">
                          {errors[`row_${idx}_templeid`]}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`assign-temple-name-${idx}`}
                      >
                        Temple Name <span className="form-required">*</span>
                      </label>
                      <input
                        id={`assign-temple-name-${idx}`}
                        type="text"
                        className={`form-input ${
                          errors[`row_${idx}_templename`] ? 'has-error' : ''
                        }`}
                        placeholder="e.g., Sangameswarar Temple"
                        value={row.templename}
                        onChange={(e) =>
                          handleRowFieldChange(idx, 'templename', e.target.value)
                        }
                      />
                      {errors[`row_${idx}_templename`] && (
                        <span className="form-error-text">
                          {errors[`row_${idx}_templename`]}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`assign-temple-deity-${idx}`}
                      >
                        Deity <span className="form-required">*</span>
                      </label>
                      <input
                        id={`assign-temple-deity-${idx}`}
                        type="text"
                        className={`form-input ${
                          errors[`row_${idx}_diety`] ? 'has-error' : ''
                        }`}
                        placeholder="e.g., Sangameswarar"
                        value={row.diety}
                        onChange={(e) =>
                          handleRowFieldChange(idx, 'diety', e.target.value)
                        }
                      />
                      {errors[`row_${idx}_diety`] && (
                        <span className="form-error-text">
                          {errors[`row_${idx}_diety`]}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`assign-temple-location-${idx}`}
                      >
                        Location <span className="form-required">*</span>
                      </label>
                      <input
                        id={`assign-temple-location-${idx}`}
                        type="text"
                        className={`form-input ${
                          errors[`row_${idx}_location`] ? 'has-error' : ''
                        }`}
                        placeholder="e.g., Bhavani"
                        value={row.location}
                        onChange={(e) =>
                          handleRowFieldChange(idx, 'location', e.target.value)
                        }
                      />
                      {errors[`row_${idx}_location`] && (
                        <span className="form-error-text">
                          {errors[`row_${idx}_location`]}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`assign-temple-price-${idx}`}
                      >
                        Price (&#8377;) (Optional)
                      </label>
                      <input
                        id={`assign-temple-price-${idx}`}
                        type="number"
                        min="0"
                        className={`form-input ${
                          errors[`row_${idx}_price`] ? 'has-error' : ''
                        }`}
                        placeholder="e.g., 250"
                        value={row.price}
                        onChange={(e) =>
                          handleRowFieldChange(idx, 'price', e.target.value)
                        }
                      />
                      {errors[`row_${idx}_price`] && (
                        <span className="form-error-text">
                          {errors[`row_${idx}_price`]}
                        </span>
                      )}
                    </div>

                    <div className="form-field">
                      <label
                        className="form-label"
                        htmlFor={`assign-temple-date-${idx}`}
                      >
                        Pooja Date (Optional)
                      </label>
                      <input
                        id={`assign-temple-date-${idx}`}
                        type="date"
                        className="form-input"
                        value={row.poojadate}
                        onChange={(e) =>
                          handleRowFieldChange(idx, 'poojadate', e.target.value)
                        }
                      />
                    </div>

                    {!isEditing && (
                      <div className="form-field form-field-full">
                        <label
                          className="form-label"
                          htmlFor={`assign-temple-thumb-${idx}`}
                        >
                          Thumbnail Image URL (Optional)
                        </label>
                        <input
                          id={`assign-temple-thumb-${idx}`}
                          type="text"
                          className="form-input"
                          placeholder="Auto-filled from temple or leave empty"
                          value={row.thumbnailimage}
                          onChange={(e) =>
                            handleRowFieldChange(
                              idx,
                              'thumbnailimage',
                              e.target.value
                            )
                          }
                        />
                      </div>
                    )}

                    <div className="form-field form-field-full">
                      <label
                        className="form-label"
                        htmlFor={`assign-temple-desc-${idx}`}
                      >
                        Description <span className="form-required">*</span>
                      </label>
                      <textarea
                        id={`assign-temple-desc-${idx}`}
                        rows="2"
                        className={`form-textarea ${
                          errors[`row_${idx}_description`] ? 'has-error' : ''
                        }`}
                        placeholder="e.g., Special pooja at Sangameswarar Temple"
                        value={row.description}
                        onChange={(e) =>
                          handleRowFieldChange(
                            idx,
                            'description',
                            e.target.value
                          )
                        }
                      />
                      {errors[`row_${idx}_description`] && (
                        <span className="form-error-text">
                          {errors[`row_${idx}_description`]}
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
                onClick={
                  editingExistingRow ? handleCancelEditExisting : onCancel
                }
                disabled={isSaving}
              >
                {editingExistingRow ? 'Cancel Edit' : 'Cancel'}
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSaving}>
                {isSaving
                  ? 'Saving...'
                  : isEditing
                    ? 'Update Assigned Temple'
                    : 'Assign Pooja Temples'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
