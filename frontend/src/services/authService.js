import api from '../config/api';

export const authService = {
  getCurrentUser: () => api.get('/auth/me/'),
  
  updateProfile: (data) => api.put('/auth/profile/', data),
  
  changePassword: (data) => api.post('/auth/change-password/', data),
};
