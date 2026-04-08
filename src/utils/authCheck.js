

 async function checkAuthToken(url, navigate) {
  const token = localStorage.getItem("Token");

  if (!token) {
    alert("No token found. Please login again.");
    navigate("/Login");
    return null;
  }

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (res.status === 403 || res.status === 401) {
      localStorage.removeItem("Token");
      alert("Session expired. Please log in again.");
      navigate("/Login");
      return null;
    }

    const data = await res.json();
    return data;

  } catch (err) {
    console.error("Token validation failed:", err.message);
    navigate("/Login");
    return null;
  }
}
export default checkAuthToken;