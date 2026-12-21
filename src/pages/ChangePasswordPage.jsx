import { useState } from 'react';
import { EyeIcon, LockIcon } from '../components/Icons';

const INITIAL_FORM = {
  previousPassword: '',
  newPassword: '',
  confirmPassword: '',
};

export function ChangePasswordPage({ currentPassword, onChangePassword, onNotify }) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [visibility, setVisibility] = useState({
    previousPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const toggleVisibility = (field) => {
    setVisibility((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.previousPassword) {
      nextErrors.previousPassword = 'Previous password is required.';
    } else if (formData.previousPassword !== currentPassword) {
      nextErrors.previousPassword = 'Previous password is incorrect.';
    }

    if (!formData.newPassword) {
      nextErrors.newPassword = 'New password is required.';
    } else if (formData.newPassword.length < 6) {
      nextErrors.newPassword = 'New password must be at least 6 characters.';
    } else if (formData.newPassword === formData.previousPassword) {
      nextErrors.newPassword = 'New password must be different from previous password.';
    }

    if (!formData.confirmPassword) {
      nextErrors.confirmPassword = 'Confirm password is required.';
    } else if (formData.confirmPassword !== formData.newPassword) {
      nextErrors.confirmPassword = 'Confirm password does not match new password.';
    }

    return nextErrors;
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
    setVisibility({
      previousPassword: false,
      newPassword: false,
      confirmPassword: false,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      if (onNotify) {
        onNotify('Please fix the highlighted password fields.', 'error');
      }
      return;
    }

    onChangePassword(formData.newPassword);
    handleReset();
  };

  return (
    <div className="page-content">
      <div className="filter-bar-row">
        <div>
          <div className="filter-summary-title">Change Password</div>
          <div className="filter-summary-sub">
            Update your administrator login password using previous, new, and confirm password
          </div>
        </div>
      </div>

      <section className="panel-card" aria-label="Change Password Form">
        <div className="panel-card-header">
          <h3 className="panel-card-title">
            <LockIcon className="sidebar-nav-icon" />
            <span>Administrator Security</span>
          </h3>
          <span className="panel-accent-tag">Admin Menu</span>
        </div>

        <div className="panel-card-body">
          <form className="admin-form" onSubmit={handleSubmit} noValidate>
            <div className="form-grid-two">
              <div className="form-field form-field-full">
                <label className="form-label" htmlFor="cp-previous-password">
                  Previous Password <span className="form-required">*</span>
                </label>
                <div className="login-password-wrap">
                  <input
                    id="cp-previous-password"
                    name="previousPassword"
                    type={visibility.previousPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    className={`form-input login-password-input ${
                      errors.previousPassword ? 'has-error' : ''
                    }`}
                    placeholder="Enter previous password"
                    value={formData.previousPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => toggleVisibility('previousPassword')}
                    aria-label={
                      visibility.previousPassword
                        ? 'Hide previous password'
                        : 'Show previous password'
                    }
                  >
                    <EyeIcon className="icon-circle-svg" />
                  </button>
                </div>
                {errors.previousPassword && (
                  <span className="form-error-text">{errors.previousPassword}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cp-new-password">
                  New Password <span className="form-required">*</span>
                </label>
                <div className="login-password-wrap">
                  <input
                    id="cp-new-password"
                    name="newPassword"
                    type={visibility.newPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`form-input login-password-input ${
                      errors.newPassword ? 'has-error' : ''
                    }`}
                    placeholder="Enter new password (min 6 chars)"
                    value={formData.newPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => toggleVisibility('newPassword')}
                    aria-label={
                      visibility.newPassword ? 'Hide new password' : 'Show new password'
                    }
                  >
                    <EyeIcon className="icon-circle-svg" />
                  </button>
                </div>
                {errors.newPassword && (
                  <span className="form-error-text">{errors.newPassword}</span>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cp-confirm-password">
                  Confirm Password <span className="form-required">*</span>
                </label>
                <div className="login-password-wrap">
                  <input
                    id="cp-confirm-password"
                    name="confirmPassword"
                    type={visibility.confirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`form-input login-password-input ${
                      errors.confirmPassword ? 'has-error' : ''
                    }`}
                    placeholder="Re-enter new password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => toggleVisibility('confirmPassword')}
                    aria-label={
                      visibility.confirmPassword
                        ? 'Hide confirm password'
                        : 'Show confirm password'
                    }
                  >
                    <EyeIcon className="icon-circle-svg" />
                  </button>
                </div>
                {errors.confirmPassword && (
                  <span className="form-error-text">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={handleReset}>
                Reset
              </button>
              <button type="submit" className="btn btn-primary">
                Update Password
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
