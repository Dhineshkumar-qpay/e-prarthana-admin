import { useState } from 'react';
import { ArrowLeftIcon, PlusIcon, TrashIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';

const MAX_IMAGE_SIZE_BYTES = 1024 * 1024;

const PAGE_CONFIG = {
  gods: {
    title: 'All Gods',
    collectionLabel: 'Gods',
    imageField: 'godimage',
    nameField: 'godname',
    nameLabel: 'God Name',
    imageLabel: 'God Image',
    idPrefix: 'god',
  },
  egreetings: {
    title: 'eGreeting',
    collectionLabel: 'eGreetings',
    imageField: 'egreetinggodimage',
    nameField: 'egreetinggodname',
    nameLabel: 'eGreeting God Name',
    imageLabel: 'eGreeting God Image',
    idPrefix: 'egreeting',
  },
  gallery: {
    title: 'Image Gallery',
    collectionLabel: 'Gallery Images',
    imageField: 'godimage',
    nameField: 'godname',
    nameLabel: 'God Name',
    imageLabel: 'God Image',
    idPrefix: 'gallery',
  },
};

function getGodId(item, gods) {
  if (item?.godId) return item.godId;
  const name = item?.egreetinggodname || item?.godname;
  return gods.find((god) => god.godname === name)?.id || '';
}

export function FreebiesImageManagerPage({
  mode,
  items,
  gods,
  action,
  initialItem,
  onSave,
  onDelete,
  onAdd,
  onCancel,
  onNotify,
}) {
  const config = PAGE_CONFIG[mode];
  const usesGodSelect = mode !== 'gods';
  const isEditing = action === 'edit';
  const [godId, setGodId] = useState(() => getGodId(initialItem, gods));
  const [godName, setGodName] = useState(() =>
    initialItem?.[config.nameField] || ''
  );
  const [image, setImage] = useState(() => initialItem?.[config.imageField] || '');
  const [imageError, setImageError] = useState('');

  const selectedGod = gods.find((god) => god.id === godId);

  const handleGodChange = (nextGodId) => {
    const god = gods.find((item) => item.id === nextGodId);
    setGodId(nextGodId);
    setGodName(god?.godname || '');
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      onNotify('Please select a valid image file.', 'error');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      onNotify('Image must be 1 MB or smaller.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        onNotify('Unable to read the selected image.', 'error');
        return;
      }
      setImage(reader.result);
      setImageError('');
    };
    reader.onerror = () => onNotify('Unable to read the selected image.', 'error');
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!usesGodSelect && !godName.trim()) {
      onNotify('Enter a god name before saving.', 'error');
      return;
    }
    if (usesGodSelect && !selectedGod) {
      onNotify('Select a god before saving this image.', 'error');
      return;
    }
    if (!image) {
      setImageError(`${config.imageLabel} is required.`);
      onNotify(`Please select a ${config.imageLabel.toLowerCase()}.`, 'error');
      return;
    }

    const record = {
      id: initialItem?.id || null,
      [config.nameField]: usesGodSelect ? (selectedGod?.godname || godName) : godName.trim(),
      [config.imageField]: image,
    };
    if (usesGodSelect) record.godId = godId || selectedGod?.id || '';
    onSave(record);
  };

  if (action === 'add' || action === 'edit') {
    return (
      <div className="page-content">
        <div className="form-page-bar">
          <div>
            <h2 className="form-page-heading">
              {isEditing ? `Edit ${config.title} Image` : `Add ${config.title}`}
            </h2>
            <p className="form-page-sub">Freebies &bull; {config.title}</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>
            <ArrowLeftIcon className="icon-circle-svg" />
            <span>Back to List</span>
          </button>
        </div>

        <section className="panel-card" aria-label={`${config.title} Image Form`}>
          <div className="panel-card-header">
            <h3 className="panel-card-title">
              <span>{config.title} Image Details</span>
              <span className="panel-accent-tag">{isEditing ? 'Edit Mode' : 'New Entry'}</span>
            </h3>
          </div>
          <div className="panel-card-body">
            <form className="admin-form" onSubmit={handleSubmit} noValidate>
              {usesGodSelect ? (
                <div className="form-field">
                  <label className="form-label" htmlFor={`${mode}-god`}>
                    Select God <span className="form-required">*</span>
                  </label>
                  <SearchableSelect
                    id={`${mode}-god`}
                    value={godId}
                    options={gods.map((god) => ({
                      value: god.id,
                      label: god.godname,
                    }))}
                    onChange={handleGodChange}
                    placeholder={gods.length ? 'Select a god' : 'Add a god first'}
                    searchPlaceholder="Search gods..."
                    disabled={gods.length === 0}
                    ariaLabel="Select God"
                  />
                </div>
              ) : (
                <div className="form-field">
                  <label className="form-label" htmlFor={`${mode}-god-name`}>
                    God Name <span className="form-required">*</span>
                  </label>
                  <input
                    id={`${mode}-god-name`}
                    className="form-input"
                    type="text"
                    value={godName}
                    onChange={(event) => setGodName(event.target.value)}
                    placeholder="Enter god name"
                    required
                  />
                </div>
              )}

              {usesGodSelect && (
                <div className="form-field">
                  <label className="form-label">{config.nameLabel}</label>
                  <input
                    className="form-input"
                    type="text"
                    value={selectedGod?.godname || godName}
                    readOnly
                  />
                </div>
              )}

              <div className="form-field">
                <label className="form-label" htmlFor={`${mode}-image`}>
                  {config.imageLabel} <span className="form-required">*</span>
                </label>
                <input
                  id={`${mode}-image`}
                  className={`form-input ${imageError ? 'has-error' : ''}`}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {imageError && <span className="form-error-text">{imageError}</span>}
                <span className="form-hint">Select an image file up to 1 MB.</span>
              </div>

              {image && (
                <div className="support-payment-pending">
                  <img src={image} alt={`${config.title} preview`} />
                  <span>{config.imageLabel} preview</span>
                </div>
              )}

              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={onCancel}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Save Changes' : 'Add Image'}
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">{config.title}</div>
            <div className="filter-summary-sub">Freebies &bull; Manage {config.title}</div>
          </div>
        </div>
        <div className="filter-bar-right">
          <button type="button" className="btn btn-primary" onClick={onAdd}>
            <PlusIcon className="sidebar-nav-icon" />
            <span>Add {mode === 'gods' ? 'God' : 'Image'}</span>
          </button>
        </div>
      </div>

      <section className="support-payment-list" aria-label={config.collectionLabel}>
        <div className="support-payment-list-heading">
          <h2 className="filter-summary-title">{config.collectionLabel}</h2>
          <span className="event-count-badge">
            {items.length} {items.length === 1 ? 'Record' : 'Records'}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="empty-state support-payment-empty">
            <p className="empty-state-title">No {config.collectionLabel} Found</p>
            <p>Select Add to create the first record.</p>
          </div>
        ) : (
          <div className="support-payment-grid">
            {items.map((item, index) => (
              <article className="support-payment-card" key={item.id}>
                <div className="support-payment-preview">
                  <img
                    src={item[config.imageField]}
                    alt={item[config.nameField] || `${config.title} ${index + 1}`}
                  />
                </div>
                <div className="support-payment-card-actions">
                  <span className="support-payment-card-label">
                    {item[config.nameField] || `${config.title} ${index + 1}`}
                  </span>
                  <div className="table-actions">
                    <button
                      type="button"
                      className="icon-circle-btn"
                      onClick={() => onEdit(item)}
                      title={`Edit ${config.title}`}
                      aria-label={`Edit ${item[config.nameField] || config.title}`}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="icon-circle-btn is-danger"
                      onClick={() => {
                        if (window.confirm(`Delete "${item[config.nameField]}"?`)) {
                          onDelete(item.id);
                        }
                      }}
                      title={`Delete ${config.title}`}
                      aria-label={`Delete ${item[config.nameField] || config.title}`}
                    >
                      <TrashIcon className="icon-circle-svg" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
