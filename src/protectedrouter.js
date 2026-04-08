
import { Navigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("Token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  try {
    const decoded = jwtDecode(token);
    const currentTime = Date.now() / 1000;

    if (decoded.exp < currentTime) {
      localStorage.removeItem("Token");
      alert("Session expired. Please log in again.");
      return <Navigate to="/" replace />;
    }

    return children;

  } catch (err) {
    console.error("Invalid token", err);
    localStorage.removeItem("Token");
    return <Navigate to="/" replace />;
  }
};

export default ProtectedRoute;




