import { useState } from 'react';
import { PlusIcon, TrashIcon } from '../components/Icons';

const MAX_IMAGE_SIZE_BYTES = 1024 * 1024;

export function SupportPaymentOptionsPage({
  paymentOptions,
  onAddPaymentOption,
  onDeletePaymentOption,
  onNotify,
}) {
  const [selectedImage, setSelectedImage] = useState(null);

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
      setSelectedImage(reader.result);
    };
    reader.onerror = () => {
      onNotify('Unable to read the selected image.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveImage = () => {
    if (!selectedImage) return;
    onAddPaymentOption(selectedImage);
    setSelectedImage(null);
  };

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div className="filter-bar-left">
          <div>
            <div className="filter-summary-title">Support Payment Options</div>
            <div className="filter-summary-sub">Manage payment option images</div>
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="Add Support Payment Image">
        <div className="panel-card-header">
          <h2 className="panel-card-title">Payment Option Image</h2>
        </div>
        <div className="panel-card-body">
          <div className="support-payment-upload">
            <div className="form-field">
              <label className="form-label" htmlFor="support-payment-image">
                Image
              </label>
              <input
                id="support-payment-image"
                className="form-input"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              <span className="form-hint">Select an image file up to 1 MB.</span>
            </div>

            {selectedImage && (
              <div className="support-payment-pending">
                <img src={selectedImage} alt="Selected payment option preview" />
                <button type="button" className="btn btn-primary" onClick={handleSaveImage}>
                  <PlusIcon className="sidebar-nav-icon" />
                  <span>Add Image</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="support-payment-list" aria-label="Saved Support Payment Images">
        <div className="support-payment-list-heading">
          <h2 className="filter-summary-title">Saved Images</h2>
          <span className="event-count-badge">
            {paymentOptions.length} {paymentOptions.length === 1 ? 'Image' : 'Images'}
          </span>
        </div>

        {paymentOptions.length === 0 ? (
          <div className="empty-state support-payment-empty">
            <p className="empty-state-title">No Payment Images Added</p>
            <p>Select an image above to add a support payment option.</p>
          </div>
        ) : (
          <div className="support-payment-grid">
            {paymentOptions.map((option, index) => (
              <article className="support-payment-card" key={option.id}>
                <div className="support-payment-preview">
                  <img
                    src={option.image}
                    alt={`Support payment option ${index + 1}`}
                  />
                </div>
                <div className="support-payment-card-actions">
                  <span className="support-payment-card-label">
                    Payment Option {index + 1}
                  </span>
                  <button
                    type="button"
                    className="icon-circle-btn is-danger"
                    onClick={() => {
                      if (window.confirm('Remove this support payment image?')) {
                        onDeletePaymentOption(option.id);
                      }
                    }}
                    title="Remove payment image"
                    aria-label={`Remove payment option ${index + 1}`}
                  >
                    <TrashIcon className="icon-circle-svg" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
