import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      //fix for reroute to login when already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (userData) => api.post('/api/auth/register', userData),
  login: (credentials) => api.post('/api/auth/login', credentials),
  requestReactivation: (credentials) => api.post('/api/auth/request-reactivation', credentials),
};

export const userService = {
  getAllUsers: () => api.get('/api/users'),
  getUserById: (id) => api.get(`/api/users/${id}`),
  getCurrentUser: () => api.get('/api/users/me'),
  updateUser: (id, userData) => api.put(`/api/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/api/users/${id}`),
  changePassword: (id, payload) => api.post(`/api/users/${id}/change-password`, payload),
  
  // Researcher requests
  getResearcherRequests: () => api.get('/api/users/researcher-requests'),
  approveResearcher: (id) => api.post(`/api/users/${id}/approve-researcher`),
  rejectResearcher: (id) => api.post(`/api/users/${id}/reject-researcher`),
  
  // Account deactivation/reactivation
  deactivateAccount: (id) => api.post(`/api/users/${id}/deactivate`),
  getReactivationRequests: () => api.get('/api/users/reactivation-requests'),
  approveReactivation: (id) => api.post(`/api/users/${id}/approve-reactivation`),
  rejectReactivation: (id) => api.post(`/api/users/${id}/reject-reactivation`),
  adminToggleUserStatus: (id, active) => api.post(`/api/users/${id}/toggle-status`, { active }),
  
  // Admin
  adminUpdateUser: (id, userData) => api.put(`/api/users/${id}/admin-update`, userData),
};

export const studyService = {
  createStudy: (studyData) => api.post('/api/studies', studyData),
  updateStudy: (studyId, studyData) => api.put(`/api/studies/${studyId}`, studyData),
  getStudyById: (studyId) => api.get(`/api/studies/${studyId}`),
  getAllStudies: () => api.get('/api/studies'),
  getMyStudies: () => api.get('/api/studies/my-studies'),
  getMyAssignedStudies: () => api.get('/api/studies/my-assigned-studies'),
  getMyCompletedStudies: () => api.get('/api/studies/my-completed-studies'),
  getStudiesByStatus: (status) => api.get(`/api/studies/status/${status}`),
  getActiveStudies: () => api.get('/api/studies/active'),
  deleteStudy: (studyId) => api.delete(`/api/studies/${studyId}`),
  publishStudy: (studyId) => api.post(`/api/studies/${studyId}/publish`),
  getStudyEnrollments: (studyId) => api.get(`/api/studies/${studyId}/enrollments`),
  getStudyEnrollmentStats: (studyId) => api.get(`/api/studies/${studyId}/enrollment-stats`),
  enrollParticipant: (studyId, participantId) => api.post(`/api/studies/${studyId}/enrollments`, { participantId }),
  getAvailableParticipants: (studyId) => api.get(`/api/studies/${studyId}/available-participants`),
  unenrollParticipant: (studyId, enrollmentId) => api.delete(`/api/studies/${studyId}/enrollments/${enrollmentId}`),
};

export const artifactService = {
  uploadArtifacts: (files, studyId = null) => {
    const formData = new FormData();
    files.forEach(file => formData.append('files', file));
    if (studyId) {
      formData.append('studyId', studyId);
    }
    return api.post('/api/artifacts', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  getMyArtifacts: () => api.get('/api/artifacts/mine'),
};

export default api;