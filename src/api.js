async function request(path, options = {}) {
  try {
    const response = await fetch(`/api${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
    if (response.status === 204) return null;
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.message || "The request failed.");
      error.status = response.status;
      throw error;
    }
    return data;
  } catch (error) {
    throw new Error(error.message || "Cannot reach the server. Is the API running?");
  }
}
const json = (method, data) => ({ method, body: JSON.stringify(data) });

export const getStudents = () => request("/students");
export const createStudent = (student) => request("/students", json("POST", student));
export const updateStudent = (id, student) => request(`/students/${id}`, json("PUT", student));
export const deleteStudent = (id) => request(`/students/${id}`, { method: "DELETE" });
export const getDashboard = () => request("/dashboard");
export const getAlerts = (status) => request(`/alerts${status ? `?status=${encodeURIComponent(status)}` : ""}`);
export const updateAlert = (id, status) => request(`/alerts/${id}`, json("PATCH", { status }));
export const getAnalytics = () => request("/analytics");
export const getSession = () => request("/auth/session");
export const login = (email, password) => request("/auth/login", json("POST", { email, password }));
export const signup = (fullName, email, password) => request("/auth/register", json("POST", { fullName, email, password }));
export const logout = () => request("/auth/logout", { method: "POST" });
