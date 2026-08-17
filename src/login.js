import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';
import checkAuthToken from './utils/authCheck';

const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:3001';

function Login() {
  const [isSignUp, setIsSignUp] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // OTP states
  const [otp, setOtp] = useState('');
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResendingOtp, setIsResendingOtp] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const navigate = useNavigate();

  // Button / heading text
  const authModeLabel = isOtpStep
    ? 'Verify OTP'
    : isSignUp
    ? 'Sign Up'
    : 'Login';

  // Switch between Login and Signup
  const switchAuthMode = () => {
    setIsSignUp((currentMode) => !currentMode);

    setIsOtpStep(false);

    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setOtp('');
    setResendCooldown(0);
    setIsResendingOtp(false);

    setError('');
    setMessage('');
    setShowPassword(false);
  };

  // Complete login after successful password/OTP verification
  const completeLogin = async (data) => {
    if (!data.token) {
      setError('Login token was not received from the server.');
      return;
    }

    // Save token
    localStorage.setItem('Token', data.token);

    try {
      // Check whether token is valid
      const currentUser = await checkAuthToken(
        `${API_BASE_URL}/api/auth/me`,
        navigate
      );

      if (!currentUser) {
        return;
      }

      setMessage(
        `${isOtpStep ? 'OTP verification' : authModeLabel} successful`
      );

      // Navigate to dashboard
      navigate('/Dashboard', {
        state: {
          email: data.user?.email || email,
        },
      });
    } catch (err) {
      console.error('Authentication check error:', err);
      setError('Authentication failed. Please login again.');
      localStorage.removeItem('Token');
    }
  };

  // Main form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError('');
    setMessage('');

    /*
     * ==========================
     * STEP 2: VERIFY OTP
     * ==========================
     */
    if (isOtpStep) {
      if (!otp.trim()) {
        setError('OTP is required.');
        return;
      }

      if (otp.length !== 6) {
        setError('OTP must be 6 digits.');
        return;
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/verify-otp`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              email,
              otp,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || 'OTP verification failed.'
          );
        }

        // OTP verified successfully
        await completeLogin(data);
      } catch (err) {
        console.error('OTP verification error:', err);
        setError(err.message || 'OTP verification failed.');
      }

      return;
    }

    /*
     * ==========================
     * NORMAL LOGIN / SIGNUP
     * ==========================
     */

    if (!email.trim()) {
      setError('Email is required.');
      return;
    }

    if (!password.trim()) {
      setError('Password is required.');
      return;
    }

    // Signup password validation
    if (isSignUp && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    // Confirm password
    if (isSignUp && password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      const endpoint = isSignUp ? 'register' : 'login';

      const response = await fetch(
        `${API_BASE_URL}/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `${authModeLabel} failed.`
        );
      }

      /*
       * ==========================
       * OTP REQUIRED FOR LOGIN
       * ==========================
       *
       * Backend should return:
       *
       * {
       *   requiresOtp: true,
       *   message: "OTP sent to your email"
       * }
       */

      if (!isSignUp && data.requiresOtp) {
        setIsOtpStep(true);
        setOtp('');
        setResendCooldown(60);

        setMessage(
          data.message || 'OTP sent to your email'
        );

        return;
      }

      /*
       * Signup or normal login completed
       */
      await completeLogin(data);
    } catch (err) {
      console.error('Authentication error:', err);

      setError(
        err.message || `${authModeLabel} failed.`
      );
    }
  };

  /*
   * ==========================
   * BACK TO LOGIN
   * ==========================
   */
  const handleBackToLogin = () => {
    setIsOtpStep(false);
    setOtp('');
    setResendCooldown(0);
    setIsResendingOtp(false);

    setError('');
    setMessage('');
  };

  useEffect(() => {
    if (resendCooldown <= 0) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setResendCooldown((secondsLeft) => secondsLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResendingOtp) {
      return;
    }

    setError('');
    setMessage('');
    setIsResendingOtp(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/resend-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to resend OTP.');
      }

      setOtp('');
      setResendCooldown(60);
      setMessage(data.message || 'OTP sent to your email');
    } catch (err) {
      console.error('Resend OTP error:', err);
      setError(err.message || 'Failed to resend OTP.');
    } finally {
      setIsResendingOtp(false);
    }
  };

  /*
   * ==========================
   * RENDER
   * ==========================
   */

  return (
    <div className="div">
      <form onSubmit={handleSubmit}>

        {/* Heading */}
        <h2>{authModeLabel}</h2>

        {/* ================= EMAIL ================= */}

        <label>Email:</label>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isOtpStep}
          placeholder="Enter your email"
          required
        />

        {/* ================= PASSWORD ================= */}

        {!isOtpStep && (
          <>
            <label>Password:</label>

            <div className="password-wrapper">
              <input
                type={
                  showPassword
                    ? 'text'
                    : 'password'
                }
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                placeholder="Enter your password"
                required
              />

              <span
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                className="toggle-password"
              >
                {showPassword ? 'Hide' : 'Show'}
              </span>
            </div>
          </>
        )}

        {/* ================= CONFIRM PASSWORD ================= */}

        {isSignUp && !isOtpStep && (
          <>
            <label>Confirm Password:</label>

            <input
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              placeholder="Confirm your password"
              required
            />
          </>
        )}

        {/* ================= OTP ================= */}

        {isOtpStep && (
          <>
            <label>OTP:</label>

            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                const value = e.target.value
                  .replace(/\D/g, '')
                  .slice(0, 6);

                setOtp(value);
              }}
              placeholder="Enter 6-digit OTP"
              autoComplete="one-time-code"
              required
            />

            <p>
              A 6-digit OTP has been sent to:
              <br />
              <strong>{email}</strong>
            </p>

            <button
              className="link-button"
              type="button"
              onClick={handleResendOtp}
              disabled={resendCooldown > 0 || isResendingOtp}
            >
              {isResendingOtp
                ? 'Sending OTP...'
                : resendCooldown > 0
                ? `Resend OTP in ${resendCooldown}s`
                : 'Resend OTP'}
            </button>
          </>
        )}

        {/* ================= ERROR ================= */}

        {error && (
          <p className="error-msg">
            {error}
          </p>
        )}

        {/* ================= SUCCESS ================= */}

        {message && (
          <p className="success-msg">
            {message}
          </p>
        )}

        {/* ================= MAIN BUTTON ================= */}

        <button
          className="BUTTON"
          type="submit"
        >
          {authModeLabel}
        </button>

        {/* ================= OTP BACK BUTTON ================= */}

        {isOtpStep && (
          <button
            className="link-button"
            type="button"
            onClick={handleBackToLogin}
          >
            Back to login
          </button>
        )}

        {/* ================= LOGIN / SIGNUP SWITCH ================= */}

        {!isOtpStep && (
          <button
            className="link-button"
            type="button"
            onClick={switchAuthMode}
          >
            {isSignUp
              ? 'Already have an account? Login'
              : 'New user? Sign up'}
          </button>
        )}

      </form>
    </div>
  );
}

export default Login;