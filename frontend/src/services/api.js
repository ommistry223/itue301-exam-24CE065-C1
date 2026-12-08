const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

/**
 * Shared HTTP helper for MediSlot REST API requests.
 */
async function apiRequest(endpoint, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return {
    ...data,
    cacheHeader: response.headers.get('X-Cache'),
  };
}

export async function fetchApiHealth() {
  return apiRequest('/health');
}

export async function registerPatientApi(payload) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: payload,
  });
}

export async function loginUserApi(payload) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export async function fetchDoctorsApi(filters = {}) {
  const params = new URLSearchParams();
  if (filters.specialization) {
    params.set('specialization', filters.specialization);
  }
  if (filters.isAvailable !== undefined && filters.isAvailable !== '') {
    params.set('isAvailable', String(filters.isAvailable));
  }
  const query = params.toString();
  return apiRequest(`/doctors${query ? `?${query}` : ''}`);
}

export async function updateDoctorAvailabilityApi(doctorId, isAvailable, token) {
  return apiRequest(`/doctors/${doctorId}`, {
    method: 'PATCH',
    body: { isAvailable },
    token,
  });
}

export async function fetchBookedSlotsApi(doctorId, date) {
  const params = new URLSearchParams({ doctorId, date });
  return apiRequest(`/appointments/slots?${params.toString()}`);
}

export async function bookAppointmentApi(payload, token) {
  return apiRequest('/appointments', {
    method: 'POST',
    body: payload,
    token,
  });
}

export async function fetchMyAppointmentsApi(filters = {}, token) {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.visitType) params.set('visitType', filters.visitType);
  const query = params.toString();
  return apiRequest(`/appointments/my${query ? `?${query}` : ''}`, { token });
}

export async function fetchDoctorAppointmentsApi(filters = {}, token) {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.visitType) params.set('visitType', filters.visitType);
  const query = params.toString();
  return apiRequest(`/appointments/doctor${query ? `?${query}` : ''}`, { token });
}

export async function cancelAppointmentApi(appointmentId, token) {
  return apiRequest(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
    token,
  });
}

export async function updateAppointmentStatusApi(appointmentId, status, token) {
  return apiRequest(`/appointments/${appointmentId}/status`, {
    method: 'PATCH',
    body: { status },
    token,
  });
}

export { API_BASE_URL };
