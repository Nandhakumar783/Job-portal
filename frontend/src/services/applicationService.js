import api from '../config/api';

export const applicationService = {
  getAllApplications: (params) => api.get('/applications/', { params }),

  getApplicationById: (id) => api.get(`/applications/${id}/`),

  createApplication: (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key]);
      }
    });
    return api.post('/applications/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Correct endpoint — hits the custom @action update_status
  updateApplicationStatus: (id, status) =>
    api.patch(`/applications/${id}/update_status/`, { status }),

  getMyApplications: () => api.get('/applications/'),

  getStatistics: () => api.get('/applications/statistics/'),
};
