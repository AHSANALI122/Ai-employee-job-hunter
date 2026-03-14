import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// CV API
export const cvAPI = {
  upload: async (file: File, userId: number = 1) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', userId.toString());
    
    const response = await api.post('/api/cv/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  
  getAll: async (userId: number = 1) => {
    const response = await api.get(`/api/cv/?user_id=${userId}`);
    return response.data;
  },
  
  getById: async (cvId: number) => {
    const response = await api.get(`/api/cv/${cvId}`);
    return response.data;
  },
  
  activate: async (cvId: number) => {
    const response = await api.put(`/api/cv/${cvId}/activate`);
    return response.data;
  },
  
  delete: async (cvId: number) => {
    const response = await api.delete(`/api/cv/${cvId}`);
    return response.data;
  },
};

// Jobs API
export const jobsAPI = {
  search: async (query?: string, location?: string, jobType?: string, cvId?: number, limit: number = 20) => {
    const params = new URLSearchParams();
    if (query) params.append('query', query);
    if (location) params.append('location', location);
    if (jobType) params.append('job_type', jobType);
    if (cvId) params.append('cv_id', cvId.toString());
    params.append('limit', limit.toString());
    
    const response = await api.get(`/api/jobs/search?${params}`);
    return response.data;
  },
  
  getSaved: async () => {
    const response = await api.get('/api/jobs/saved');
    return response.data;
  },
  
  save: async (jobId: number) => {
    const response = await api.post(`/api/jobs/${jobId}/save`);
    return response.data;
  },
  
  unsave: async (jobId: number) => {
    const response = await api.delete(`/api/jobs/${jobId}/save`);
    return response.data;
  },
  
  markApplied: async (jobId: number) => {
    const response = await api.post(`/api/jobs/${jobId}/apply`);
    return response.data;
  },
  
  getMatched: async (cvId: number, limit: number = 20) => {
    const response = await api.get(`/api/jobs/match/${cvId}?limit=${limit}`);
    return response.data;
  },
};

// Alerts API
export const alertsAPI = {
  create: async (name: string, searchCriteria: object, frequency: string = 'daily', notificationEmail?: string) => {
    const response = await api.post('/api/alerts/create', {
      name,
      search_criteria: searchCriteria,
      frequency,
      notification_email: notificationEmail,
      user_id: 1,
    });
    return response.data;
  },

  getAll: async (userId: number = 1) => {
    const response = await api.get(`/api/alerts/?user_id=${userId}`);
    return response.data;
  },

  toggle: async (alertId: number) => {
    const response = await api.put(`/api/alerts/${alertId}/toggle`);
    return response.data;
  },

  update: async (alertId: number, data: { name?: string; frequency?: string; searchCriteria?: object }) => {
    const response = await api.put(`/api/alerts/${alertId}/update`, {
      name: data.name,
      frequency: data.frequency,
      search_criteria: data.searchCriteria,
    });
    return response.data;
  },

  delete: async (alertId: number) => {
    const response = await api.delete(`/api/alerts/${alertId}`);
    return response.data;
  },
};

// Cover Letter API
export const coverLetterAPI = {
  generate: async (jobDescription: string, cvId: number, companyName?: string, jobTitle?: string) => {
    const response = await api.post('/api/cover-letter/generate', {
      job_description: jobDescription,
      cv_id: cvId,
      company_name: companyName,
      job_title: jobTitle,
    });
    return response.data;
  },
  
  generateFromJob: async (jobId: number, cvId: number) => {
    const response = await api.post('/api/cover-letter/generate-from-job', null, {
      params: { job_id: jobId, cv_id: cvId },
    });
    return response.data;
  },
};

// Chat API (WebSocket)
export const chatAPI = {
  getWebSocketUrl: () => {
    const wsUrl = API_URL.replace('http://', 'ws://').replace('https://', 'wss://');
    return `${wsUrl}/api/chat/ws`;
  },
  
  sendMessage: async (message: string, cvId?: number) => {
    const response = await api.post('/api/chat/message', { message, cv_id: cvId });
    return response.data;
  },
};
