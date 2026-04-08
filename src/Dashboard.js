import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { useNavigate, useLocation } from 'react-router-dom';
import './App.css';

function Dashboard() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('Token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setEmail(decoded.email);

        // Get password from location state (passed from Login)
        if (location.state && location.state.password) {
          setPassword(location.state.password);
        }

      } catch (err) {
        console.error("Invalid token", err);
        localStorage.removeItem('Token');
        navigate('/Login');
      }
    }
  }, [navigate, location.state]);

  const handleLogout = () => {
    localStorage.removeItem("Token");
    navigate('/');
  };

  return (
    <div className='div2'>
      <h1 className='H1'>Welcome to Dashboard</h1>
      <h2 className='H1'>You can RE-check your credentials</h2>

      <div className='gaurish'>
        <p><b>Email:</b> {email}</p>
        <p><b>Password:</b> {password}</p>
      </div>
    </div>
  );
}

export default Dashboard;
