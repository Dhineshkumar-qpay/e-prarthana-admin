import { useState } from 'react';
import appLogo from '../assets/eprarthana-logo.png';
import { EyeIcon, LockIcon } from '../components/Icons';

const DEFAULT_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
};

export function LoginPage({
  onLogin,
  onNotify,
  expectedPassword = DEFAULT_CREDENTIALS.password,
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedUser = username.trim();
    const nextErrors = {};

    if (!trimmedUser) {
      nextErrors.username = 'Username is required.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (onNotify) {
        onNotify('Please enter both username and password.', 'error');
      }
      return;
    }

    if (
      trimmedUser.toLowerCase() !== DEFAULT_CREDENTIALS.username ||
      password !== expectedPassword
    ) {
      setErrors({
        username: 'Invalid username or password.',
        password: 'Invalid username or password.',
      });
      if (onNotify) {
        onNotify('Invalid username or password.', 'error');
      }
      return;
    }

    setErrors({});
    onLogin({ username: trimmedUser });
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
            Enter your username and password to access the dashboard
          </p>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="login-username">
              Username <span className="form-required">*</span>
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              className={`form-input ${errors.username ? 'has-error' : ''}`}
              placeholder="Enter username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (errors.username) {
                  setErrors((prev) => ({ ...prev, username: '' }));
                }
              }}
            />
            {errors.username && (
              <span className="form-error-text">{errors.username}</span>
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
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: '' }));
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

          <button type="submit" className="btn btn-primary login-submit-btn">
            <LockIcon className="sidebar-nav-icon" />
            <span>Sign In</span>
          </button>
        </form>

        <div className="login-hint-box">
          <span>
            Demo Credentials: <strong>admin</strong> / <strong>admin123</strong>
          </span>
        </div>
      </section>
    </div>
  );
}
