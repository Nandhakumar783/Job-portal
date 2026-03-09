import api from '../config/api';

export const interviewService = {
  getAllInterviews: (params) => api.get('/interviews/', { params }),
  
  getInterviewById: (id) => api.get(`/interviews/${id}/`),
  
  createInterview: (data) => api.post('/interviews/', data),
  
  updateInterview: (id, data) => api.put(`/interviews/${id}/`, data),
  
  deleteInterview: (id) => api.delete(`/interviews/${id}/`),
  
  markCompleted: (id) => api.patch(`/interviews/${id}/`, { is_completed: true }),
};
