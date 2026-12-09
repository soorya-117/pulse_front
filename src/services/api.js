const API_URL = import.meta.env.VITE_API_URL || "https://client-server-i2mw.onrender.com/api/v1";

// Helper function to call the Express backend API
export async function api(path, options = {}) {
  const token = localStorage.getItem("pulseworks-token");
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };

  if (token) {
    headers["Authorization"] = "Bearer " + token;
  }

  const response = await fetch(API_URL + path, { ...options, headers });
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401 && token) {
      localStorage.removeItem("pulseworks-token");
    }
    throw new Error((data && data.message) || "Request failed. Please try again.");
  }

  return data;
}
