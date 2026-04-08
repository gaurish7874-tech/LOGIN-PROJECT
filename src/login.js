import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';
import checkAuthToken from './utils/authCheck'

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  // ✅ Password Validation
  function validatePassword(pwd) {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
    return regex.test(pwd);
  }

  // ✅ Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validatePassword(password)) {
      setError('Password must be at least 8 characters, include uppercase, lowercase, number, and special character.');
      return;
    }

    setError('');
    try {
     
      const response = await fetch('http://192.168.2.22:3000/login__and_registeration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      const token = data.token;
      localStorage.setItem('Token', token);

      const protectedRes = await checkAuthToken('http://localhost:3000/dashboard', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // if (protectedRes.status === 403) {
      //   localStorage.removeItem('Token');
      //   alert('Session expired or invalid token. Please log in again.');
      //   navigate('/Login');
      //   return;
      // }

      console.log('Login data posted:', data);
      setMessage('Login successful');

  
      navigate('/Dashboard', { state: { email, password } });

    } catch (err) {
      console.error('Error:', err.message);
      setMessage('Something went wrong');
    }
  };

  return (
    <div className="div">
      <form onSubmit={handleSubmit}>
        <h2>Login</h2>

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
            {showPassword ? '🙈 Hide' : '👁️ Show'}
          </span>
        </div>

        {error && <p className="error-msg">{error}</p>}
        {message && <p className="success-msg">{message}</p>}

        <button className="BUTTON" type="submit">Login</button>
      </form>
    </div>
  );
}

export default Login;
