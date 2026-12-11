/**
 * API Service Layer - Complete (Patient + Doctor)
 *
 * Paths include "/api/...". Use same-origin + Vite proxy → backend :3001
 * (see vite.config.js). Optional: VITE_API_URL=http://localhost:3001
 */

const BASE_URL = import.meta.env.VITE_API_URL || "";

/* ───────────────── AUTH HEADERS ───────────────── */
export function authHeaders() {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userName");
      localStorage.removeItem("role");
    }
    const msg = data.message || data.error || data.detail || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data;
}

async function request(path, options = {}) {
  const url = path.startsWith("http") ? path : `${BASE_URL}${path}`;
  try {
    const res = await fetch(url, options);
    return handleResponse(res);
  } catch (err) {
    if (err instanceof TypeError) {
      throw new Error(
        "Cannot reach the backend. Is it running on port 3001?"
      );
    }
    throw err;
  }
}

/* ───────────────── AUTH ───────────────── */

export async function login(email, password) {
  return request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export async function register(data) {
  return request("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

/* ───────────────── DOCTOR PUBLIC ───────────────── */

export async function fetchDoctors(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return request(`/api/doctors${qs ? "?" + qs : ""}`);
}

export async function fetchDoctorById(id) {
  return request(`/api/doctors/${id}`);
}

export async function fetchSpecialties() {
  return request("/api/doctors/specialties");
}

/* ───────────────── DOCTOR PRIVATE ───────────────── */

export async function fetchDoctorDashboard() {
  return request("/api/doctors/dashboard", { headers: authHeaders() });
}

export async function fetchDoctorProfile() {
  return request("/api/doctors/me", { headers: authHeaders() });
}

export async function updateDoctorProfile(data) {
  return request("/api/doctors/me", {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
}

/* ───────────────── DOCTOR AVAILABILITY ───────────────── */

export async function fetchMyAvailability() {
  return request("/api/doctors/availability", { headers: authHeaders() });
}

export async function createAvailability(data) {
  return request("/api/doctors/availability", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
}

export async function updateAvailability(id, data) {
  return request(`/api/doctors/availability/${id}`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
}

export async function deleteAvailability(id) {
  return request(`/api/doctors/availability/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
}

/* ───────────────── DOCTOR APPOINTMENTS ───────────────── */

export async function fetchDoctorAppointments() {
  return request("/api/doctors/appointments", { headers: authHeaders() });
}

export async function updateAppointmentStatus(id, status, notes) {
  return request(`/api/doctors/appointments/${id}/status`, {
    method: "PATCH",
    headers: authHeaders(),
    body: JSON.stringify({ status, ...(notes ? { notes } : {}) }),
  });
}

/* ───────────────── PATIENT APPOINTMENTS ───────────────── */

export async function fetchMyAppointments() {
  return request("/api/appointments/my-appointments", { headers: authHeaders() });
}

export async function bookAppointment(payload) {
  return request("/api/appointments/book", {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
}

export async function cancelAppointment(id) {
  return request(`/api/appointments/${id}/cancel`, {
    method: "PUT",
    headers: authHeaders(),
  });
}

export async function rescheduleAppointment(id, date, time) {
  return request(`/api/appointments/${id}/reschedule`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ date, time }),
  });
}

/* ───────────────── PATIENT PROFILE ───────────────── */

export async function fetchPatientProfile() {
  return request("/api/patients/profile", { headers: authHeaders() });
}

export async function updatePatientProfile(data) {
  return request("/api/patients/profile", {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
}