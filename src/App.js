import Login from './login';
import Dashboard from './Dashboard';
import ProtectedRoute from './protectedrouter';

import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

function App() {
  const navigate = useNavigate();
  const token = localStorage.getItem('Token');

  
  const handleLogout = () => {
    localStorage.removeItem('Token');
    navigate('/'); 
  };

  
  useEffect(() => {
    if (token) {
      navigate('/Dashboard');
    } else {
      navigate('/');
    }
  }, [navigate, token]); 

  return (
    <>
      <nav>
       
        {token ? (
          <Link to="/" onClick={handleLogout}>Logout</Link>
        ) : (
          <Link to="/">Login</Link>
        )}
        {" | "}
        <Link to="/Dashboard">Dashboard</Link>
      </nav>

      <div>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            path="/Dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </>
  );
}

export default App;
