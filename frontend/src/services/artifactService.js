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
  upload(files) {
    const form = new FormData();
    Array.from(files).forEach((f) => form.append('files', f));
    return client.post('/artifacts', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getMyArtifacts() {
    return client.get('/artifacts/mine');
  },
};
