// uses the same axios instance/config as your other services
import axios from 'axios';

const client = axios.create({
  baseURL: process.env.REACT_APP_API_BASE || 'http://localhost:8080/api',
  withCredentials: false,
});

// attach JWT if you already intercept in one place, remove this if redundant
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token'); // adjust if you store elsewhere
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const artifactService = {
  /**
   * Upload multiple artifacts with optional study association
   * @param {FileList|File[]} files - Files to upload
   * @param {number} studyId - Optional study ID to link artifacts to
   * @returns {Promise} Response containing uploaded artifacts (with duplicate flags)
   */
  upload(files, studyId = null) {
    const form = new FormData();
    Array.from(files).forEach((f) => form.append('files', f));
    
    // Add studyId if provided
    if (studyId) {
      form.append('studyId', studyId);
    }
    
    return client.post('/artifacts', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  /**
   * Get current user's artifacts
   * @returns {Promise} Response with list of user's artifacts
   */
  getMyArtifacts() {
    return client.get('/artifacts/mine');
  },

  /**
   * Get artifact by ID (if you need this later)
   * @param {string} artifactId - UUID of the artifact
   * @returns {Promise}
   */
  getById(artifactId) {
    return client.get(`/artifacts/${artifactId}`);
  },

  /**
   * Download artifact file (if you need this later)
   * @param {string} artifactId - UUID of the artifact
   * @returns {Promise}
   */
  download(artifactId) {
    return client.get(`/artifacts/${artifactId}/download`, {
      responseType: 'blob',
    });
  },

  /**
   * Delete artifact (if you need this later)
   * @param {string} artifactId - UUID of the artifact
   * @returns {Promise}
   */
  delete(artifactId) {
    return client.delete(`/artifacts/${artifactId}`);
  },
};