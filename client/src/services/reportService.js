import api from './api';

const reportService = {
  // Upload and analyze a report
  uploadReport: async (file, reportName) => {
    const formData = new FormData();
    formData.append('file', file);
    if (reportName) {
      formData.append('reportName', reportName);
    }
    const response = await api.post('/reports/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Re-analyze an existing saved report (uses stored file on server)
  reanalyzeReport: async (id) => {
    const response = await api.patch(`/reports/${id}/reanalyze`);
    return response.data;
  },

  // Get all user reports
  getReports: async () => {
    const response = await api.get('/reports');
    return response.data;
  },

  // Get a specific report by ID
  getReportById: async (id) => {
    const response = await api.get(`/reports/${id}`);
    return response.data;
  },

  // Delete a report
  deleteReport: async (id) => {
    const response = await api.delete(`/reports/${id}`);
    return response.data;
  },
};

export default reportService;
