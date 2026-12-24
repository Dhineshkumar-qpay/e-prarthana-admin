import { useState } from 'react';
import appLogo from '../assets/eprarthana-logo.png';
import { EyeIcon, LockIcon } from '../components/Icons';
import { apiService } from '../services/api_service';

export function LoginPage({ onLogin, onNotify }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedEmail = email.trim();
    const nextErrors = {};

    if (!trimmedEmail) {
      nextErrors.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (onNotify) {
        onNotify('Please enter a valid email and password.', 'error');
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await apiService.login({
        email: trimmedEmail,
        password,
      });

      onLogin({
        email: trimmedEmail,
        token: response?.data?.token,
        userid: response?.data?.userid,
        message: response?.message || 'Login successful',
      });
    } catch (error) {
      const message = error?.message || 'Invalid email or password.';
      setErrors({
        email: ' ',
        password: message,
      });
      if (onNotify) {
        onNotify(message, 'error');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-shell">
      <section className="login-card" aria-label="EPrarthana Admin Login">
        <div className="login-card-accent" />

        <div className="login-header">
          <div className="login-logo-wrap">
            <img
              src={appLogo}
              alt="EPrarthana.com - The Divine Link"
              className="login-logo-img"
            />
          </div>
          <h1 className="login-title">Admin Portal Sign In</h1>
          <p className="login-subtitle">
            Enter your email and password to access the dashboard
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="login-email">
              Email <span className="form-required">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              className={`form-input ${errors.email ? 'has-error' : ''}`}
              placeholder="Enter email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email || errors.password) {
                  setErrors({});
                }
              }}
            />
            {errors.email && errors.email.trim() && (
              <span className="form-error-text">{errors.email}</span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-password">
              Password <span className="form-required">*</span>
            </label>
            <div className="login-password-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className={`form-input login-password-input ${
                  errors.password ? 'has-error' : ''
                }`}
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password || errors.email) {
                    setErrors({});
                  }
                }}
              />
              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <EyeIcon className="icon-circle-svg" />
              </button>
            </div>
            {errors.password && (
              <span className="form-error-text">{errors.password}</span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary login-submit-btn"
            disabled={isSubmitting}
          >
            <LockIcon className="sidebar-nav-icon" />
            <span>{isSubmitting ? 'Signing In...' : 'Sign In'}</span>
          </button>
        </form>

        <div className="login-hint-box">
          <span>
            Demo Credentials: <strong>admin@eprarthana.com</strong> /{' '}
            <strong>Admin@123</strong>
          </span>
        </div>
      </section>
    </div>
  );
}
