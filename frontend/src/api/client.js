const BASE_URL = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message = data?.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data;
}

export const api = {
  // Dashboard
  getDashboardSummary: () => request('/dashboard/summary'),

  // Students
  getStudents: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/students${qs ? `?${qs}` : ''}`);
  },
  createStudent: (payload) =>
    request('/students', { method: 'POST', body: JSON.stringify(payload) }),
  updateStudent: (id, payload) =>
    request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: 'DELETE' }),

  // Teachers
  getTeachers: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/teachers${qs ? `?${qs}` : ''}`);
  },
  createTeacher: (payload) =>
    request('/teachers', { method: 'POST', body: JSON.stringify(payload) }),
  updateTeacher: (id, payload) =>
    request(`/teachers/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteTeacher: (id) => request(`/teachers/${id}`, { method: 'DELETE' }),

  // Courses
  getCourses: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/courses${qs ? `?${qs}` : ''}`);
  },
  createCourse: (payload) =>
    request('/courses', { method: 'POST', body: JSON.stringify(payload) }),
  updateCourse: (id, payload) =>
    request(`/courses/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCourse: (id) => request(`/courses/${id}`, { method: 'DELETE' }),

  // Enrollments
  getEnrollments: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/enrollments${qs ? `?${qs}` : ''}`);
  },
  createEnrollment: (payload) =>
    request('/enrollments', { method: 'POST', body: JSON.stringify(payload) }),
  updateEnrollment: (id, payload) =>
    request(`/enrollments/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteEnrollment: (id) => request(`/enrollments/${id}`, { method: 'DELETE' }),

  // Attendance
  getAttendance: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== '')
    ).toString();
    return request(`/attendance${qs ? `?${qs}` : ''}`);
  },
  saveBulkAttendance: (payload) =>
    request('/attendance/bulk', { method: 'POST', body: JSON.stringify(payload) }),
};
