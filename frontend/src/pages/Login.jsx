import { useState } from 'react';
import { useApp } from '../hooks/useApp';
import Input from '../components/Input';
import Button from '../components/Button';
import './Login.css';

export default function Login({ onLogin, onNavigate }) {
  const { login, register, authLoading, authError } = useApp();
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (apiError) {
      setApiError('');
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Name validation (only for registration)
    if (isRegisterMode && !formData.name) {
      newErrors.name = 'Name is required';
    } else if (isRegisterMode && formData.name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    // Confirm password validation (only for registration)
    if (isRegisterMode && formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setApiError('');

    let result;
    if (isRegisterMode) {
      // Registration
      result = await register(formData.name, formData.email, formData.password);
    } else {
      // Login
      result = await login(formData.email, formData.password);
    }

    if (result.success) {
      onLogin(result.user);
    } else {
      setApiError(result.error || 'An error occurred. Please try again.');
    }
  };

  const toggleMode = () => {
    setIsRegisterMode(!isRegisterMode);
    setErrors({});
    setApiError('');
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    });
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="login-logo">🌱</div>
          <h1 className="login-title">Tiny Pantry</h1>
          <p className="login-subtitle">
            {isRegisterMode
              ? 'Create your account and start shopping sustainably'
              : 'Welcome back! Sign in to continue shopping'}
          </p>
        </div>

        {/* API Error Message */}
        {apiError && (
          <div className="login-api-error">
            <span className="login-api-error-icon">⚠️</span>
            <span>{apiError}</span>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          {isRegisterMode && (
            <Input
              label="Full Name"
              type="text"
              name="name"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              required
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              }
            />
          )}

          <Input
            label="Email"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            error={errors.email}
            required
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            }
          />

          <Input
            label="Password"
            type="password"
            name="password"
            placeholder={isRegisterMode ? "Create a password (min 8 characters)" : "Enter your password"}
            value={formData.password}
            onChange={handleChange}
            error={errors.password}
            required
          />

          {isRegisterMode && (
            <Input
              label="Confirm Password"
              type="password"
              name="confirmPassword"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              required
            />
          )}

          {!isRegisterMode && (
            <div className="login-forgot">
              <button type="button" className="login-forgot-btn">
                Forgot password?
              </button>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="large"
            fullWidth
            loading={authLoading}
          >
            {isRegisterMode ? 'Create Account' : 'Sign In'}
          </Button>
        </form>

        <div className="login-footer">
          <p className="login-switch">
            {isRegisterMode ? (
              <>
                Already have an account?{' '}
                <button type="button" className="login-switch-btn" onClick={toggleMode}>
                  Sign in
                </button>
              </>
            ) : (
              <>
                Don't have an account?{' '}
                <button type="button" className="login-switch-btn" onClick={toggleMode}>
                  Create one
                </button>
              </>
            )}
          </p>
        </div>

        <div className="login-sustainability">
          <div className="login-sustainability-icon">♻️</div>
          <p className="login-sustainability-text">
            Join thousands reducing waste through micro-portions
          </p>
        </div>
      </div>

      <div className="login-features">
        <div className="login-feature">
          <span className="login-feature-icon">🌍</span>
          <h3>Reduce Waste</h3>
          <p>Buy only what you need, reduce food waste</p>
        </div>
        <div className="login-feature">
          <span className="login-feature-icon">💚</span>
          <h3>Eco-Friendly</h3>
          <p>Reusable containers, sustainable shipping</p>
        </div>
        <div className="login-feature">
          <span className="login-feature-icon">📦</span>
          <h3>Micro Portions</h3>
          <p>Perfect for small households & students</p>
        </div>
      </div>
    </div>
  );
}