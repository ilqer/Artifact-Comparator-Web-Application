// uses the same axios instance/config as your other services
import axios from 'axios';

const client = axios.create({
  baseURL: process.env.REACT_APP_API_BASE || 'http://localhost:8080/api',
  withCredentials: false, // set true if you rely on cookies/CSRF instead of JWT
});

// Attach JWT (adjust if you store token elsewhere or already add via a global interceptor)
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/**
 * Optional helper: parse filename from Content-Disposition header (RFC 5987)
 * You can import this in your component if you prefer to centralize it.
 */
export const getFilenameFromResponse = (res, fallback) => {
  const cd = res?.headers?.['content-disposition'] || res?.headers?.['Content-Disposition'];
  if (!cd) return fallback;
  const m = cd.match(/filename\*=UTF-8''([^;]+)|filename="?([^"]+)"?/i);
  const raw = m?.[1] || m?.[2];
  if (!raw) return fallback;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
};

export const artifactService = {
  /**
   * Upload multiple artifacts with optional study association
   * @param {FileList|File[]} files - Files to upload
   * @param {number|string|null} studyId - Optional study ID to link artifacts to
   * @returns {Promise} Response containing uploaded artifacts (with duplicate flags)
   */
  upload(files, studyId = null) {
    const form = new FormData();
    Array.from(files).forEach((f) => form.append('files', f));
    if (studyId) form.append('studyId', studyId);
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
   * Get artifact by ID (UC2-7)
   * @param {string} artifactId - UUID of the artifact
   * @returns {Promise} Response with artifact details
   */
  getById(artifactId) {
    return client.get(`/artifacts/${artifactId}`);
  },

  /**
   * Download artifact file (returns axios response with blob in data)
   * @param {string} artifactId - UUID of the artifact
   * @returns {Promise<AxiosResponse<Blob>>}
   */
  download(artifactId) {
    return client.get(`/artifacts/${artifactId}/download`, {
      responseType: 'blob',
    });
  },

  /**
   * Delete artifact
   * @param {string} artifactId - UUID of the artifact
   * @returns {Promise}
   */
  delete(artifactId) {
    return client.delete(`/artifacts/${artifactId}`);
  },

  /**
   * Assign artifact to a study (UC2-6)
   * @param {string} artifactId - UUID of the artifact
   * @param {number} studyId - Study ID
   * @param {string} displayLabel - Optional display label
   * @returns {Promise}
   */
  assignToStudy(artifactId, studyId, displayLabel = null) {
    const params = displayLabel ? { displayLabel } : {};
    return client.post(`/artifacts/${artifactId}/assign-to-study/${studyId}`, null, { params });
  },

  /**
   * Unassign artifact from a study (UC2-6)
   * @param {string} artifactId - UUID of the artifact
   * @param {number} studyId - Study ID
   * @returns {Promise}
   */
  unassignFromStudy(artifactId, studyId) {
    return client.delete(`/artifacts/${artifactId}/unassign-from-study/${studyId}`);
  },

  /**
   * Get studies where artifact is assigned (UC2-6)
   * @param {string} artifactId - UUID of the artifact
   * @returns {Promise} Response with list of studies
   */
  getArtifactStudies(artifactId) {
    return client.get(`/artifacts/${artifactId}/studies`);
  },

  /**
   * Fetch analytics for a single artifact
   * @param {string} artifactId - UUID of the artifact
   * @returns {Promise}
   */
  getAnalytics(artifactId) {
    return client.get(`/artifacts/${artifactId}/analytics`);
  },
};

// Allow both named and default imports
export default artifactService;
