import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';
import checkAuthToken from './utils/authCheck';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function Login() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const authModeLabel = isSignUp ? 'Sign Up' : 'Login';

  const switchAuthMode = () => {
    setIsSignUp((currentMode) => !currentMode);
    setError('');
    setMessage('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password.trim()) {
      setError('Password is required.');
      return;
    }

    if (isSignUp && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    setMessage('');

    try {
      const endpoint = isSignUp ? 'register' : 'login';
      const response = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `${authModeLabel} failed`);
      }

      localStorage.setItem('Token', data.token);

      const currentUser = await checkAuthToken(`${API_BASE_URL}/api/auth/me`, navigate);
      if (!currentUser) return;

      console.log(`${authModeLabel} data posted:`, data);
      setMessage(`${authModeLabel} successful`);

      navigate('/Dashboard', {
        state: { email: data.user?.email || email, password },
      });
    } catch (err) {
      console.error('Error:', err.message);
      setError(err.message || 'Login failed');
    }
  };

  return (
    <div className="div">
      <form onSubmit={handleSubmit}>
        <h2>{authModeLabel}</h2>

        <label>Email: </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password: </label>
        <div className="password-wrapper">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            className="toggle-password"
          >
            {showPassword ? 'Hide' : 'Show'}
          </span>
        </div>

        {isSignUp && (
          <>
            <label>Confirm Password: </label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </>
        )}

        {error && <p className="error-msg">{error}</p>}
        {message && <p className="success-msg">{message}</p>}

        <button className="BUTTON" type="submit">{authModeLabel}</button>
        <button className="link-button" type="button" onClick={switchAuthMode}>
          {isSignUp ? 'Already have an account? Login' : 'New user? Sign up'}
        </button>
      </form>
    </div>
  );
}

export default Login;
