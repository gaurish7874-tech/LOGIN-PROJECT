async function checkAuthToken(url, navigate) {
  const token = localStorage.getItem("Token");

  const redirectToLogin = () => {
    if (typeof navigate === "function") {
      navigate("/");
    }
  };

  if (!token) {
    alert("No token found. Please login again.");
    redirectToLogin();
    return null;
  }

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (res.status === 403 || res.status === 401) {
      localStorage.removeItem("Token");
      alert(data.message || "Session expired. Please log in again.");
      redirectToLogin();
      return null;
    }

    if (!res.ok) {
      throw new Error(data.message || "Token validation failed");
    }

    return data;
  } catch (err) {
    console.error("Token validation failed:", err.message);
    redirectToLogin();
    return null;
  }
}

export default checkAuthToken;
