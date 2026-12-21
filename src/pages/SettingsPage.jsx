import { useState } from 'react';
import { SettingsIcon } from '../components/Icons';
import { SearchableSelect } from '../components/SearchableSelect';
import { DEFAULT_SETTINGS } from '../data/initialData';

export function SettingsPage({ settings, onSaveSettings, onResetSettings, onNotify }) {
  const [formData, setFormData] = useState(settings);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.portalName.trim()) nextErrors.portalName = 'Portal Name is required.';
    if (!formData.supportEmail.trim() || !formData.supportEmail.includes('@')) {
      nextErrors.supportEmail = 'Enter a valid support email.';
    }
    if (!formData.supportPhone.trim()) nextErrors.supportPhone = 'Support Phone is required.';
    if (!formData.defaultLeadTime.trim()) {
      nextErrors.defaultLeadTime = 'Default Lead Time is required.';
    }
    return nextErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) onNotify('Please fix the highlighted settings fields.', 'error');
      return;
    }

    onSaveSettings({
      ...formData,
      portalName: formData.portalName.trim(),
      supportEmail: formData.supportEmail.trim(),
      supportPhone: formData.supportPhone.trim(),
      defaultLeadTime: formData.defaultLeadTime.trim(),
    });
  };

  const handleRestoreDefaults = () => {
    setFormData(DEFAULT_SETTINGS);
    onResetSettings();
    setErrors({});
  };

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div>
          <div className="filter-summary-title">Portal Configuration</div>
          <div className="filter-summary-sub">
            Manage administrative defaults, support contacts, and workflow toggles
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="General Settings Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <SettingsIcon className="sidebar-nav-icon" />
            <span>General &amp; Temple Defaults</span>
          </h3>
          <span className="panel-accent-tag">Global Config</span>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field">
                <label className="form-label" htmlFor="setting-portal-name">
                  Portal Name <span className="form-required">*</span>
                </label>
                <input
                  id="setting-portal-name"
                  name="portalName"
                  type="text"
                  className={`form-input ${errors.portalName ? 'has-error' : ''}`}
                  value={formData.portalName}
                  onChange={handleChange}
                />
                {errors.portalName && (
                  <span className="form-error-text">{errors.portalName}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setting-email">
                  Support Email <span className="form-required">*</span>
                </label>
                <input
                  id="setting-email"
                  name="supportEmail"
                  type="email"
                  className={`form-input ${errors.supportEmail ? 'has-error' : ''}`}
                  value={formData.supportEmail}
                  onChange={handleChange}
                />
                {errors.supportEmail && (
                  <span className="form-error-text">{errors.supportEmail}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setting-phone">
                  Support Phone <span className="form-required">*</span>
                </label>
                <input
                  id="setting-phone"
                  name="supportPhone"
                  type="text"
                  className={`form-input ${errors.supportPhone ? 'has-error' : ''}`}
                  value={formData.supportPhone}
                  onChange={handleChange}
                />
                {errors.supportPhone && (
                  <span className="form-error-text">{errors.supportPhone}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setting-currency">
                  Default Currency
                </label>
                <SearchableSelect
                  id="setting-currency"
                  value={formData.defaultCurrency}
                  options={[
                    { value: 'INR', label: 'INR (₹)' },
                    { value: 'USD', label: 'USD ($)' },
                  ]}
                  onChange={(nextVal) =>
                    setFormData((prev) => ({ ...prev, defaultCurrency: nextVal }))
                  }
                  placeholder="Select Currency"
                  searchPlaceholder="Search currency..."
                  ariaLabel="Default Currency"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setting-leadtime">
                  Default Temple Lead Time <span className="form-required">*</span>
                </label>
                <input
                  id="setting-leadtime"
                  name="defaultLeadTime"
                  type="text"
                  className={`form-input ${errors.defaultLeadTime ? 'has-error' : ''}`}
                  value={formData.defaultLeadTime}
                  onChange={handleChange}
                />
                {errors.defaultLeadTime && (
                  <span className="form-error-text">{errors.defaultLeadTime}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="setting-rows">
                  Datatable Rows Per Page
                </label>
                <SearchableSelect
                  id="setting-rows"
                  value={formData.itemsPerPage}
                  options={[
                    { value: '10', label: '10 rows' },
                    { value: '25', label: '25 rows' },
                    { value: '50', label: '50 rows' },
                  ]}
                  onChange={(nextVal) =>
                    setFormData((prev) => ({ ...prev, itemsPerPage: nextVal }))
                  }
                  placeholder="Select Rows Per Page"
                  searchPlaceholder="Search row count..."
                  ariaLabel="Datatable Rows Per Page"
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={handleRestoreDefaults}>
                Restore Defaults
              </button>
              <button type="submit" className="btn btn-primary">
                Save Settings
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
