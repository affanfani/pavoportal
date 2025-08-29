/**
 * IDP Service API Helper
 * Handles all communication with the Pavo IDP (Intelligent Document Processing) Service
 */

import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

// Create axios instance for IDP service
const idpApi = axios.create({
  baseURL: import.meta.env.VITE_IDP_SERVICE_URL || 'http://localhost:8001',
  timeout: 120000, // 2 minutes timeout for document processing
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to add auth token
idpApi.interceptors.request.use(
  (config) => {
    const authStore = useAuthStore();
    
    // Use the main API session token for authentication
    // The IDP service will validate it with the main API
    const authToken = authStore.authToken;
    
    if (authToken) {
      // Use the session token from main API
      config.headers.Authorization = `Bearer ${authToken}`;
    } else {
      // Fall back to API key for service-to-service calls or when no user is authenticated
      const idpApiKey = import.meta.env.VITE_IDP_API_KEY || 'pavo-idp-secret-key-2024';
      config.headers.Authorization = `Bearer ${idpApiKey}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
idpApi.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle specific error cases
    if (error.response) {
      switch (error.response.status) {
        case 401:
          // Unauthorized - token might be expired
          console.error('IDP Service: Unauthorized access');
          break;
        case 413:
          // Payload too large
          console.error('IDP Service: File too large');
          break;
        case 422:
          // Validation error
          console.error('IDP Service: Validation error', error.response.data);
          break;
        case 500:
          // Server error
          console.error('IDP Service: Server error');
          break;
      }
    } else if (error.request) {
      // Request made but no response received
      console.error('IDP Service: No response from server');
    } else {
      // Something else happened
      console.error('IDP Service: Request error', error.message);
    }
    
    return Promise.reject(error);
  }
);

/**
 * IDP Service API methods
 */
export const idpService = {
  /**
   * Check IDP service health
   */
  async healthCheck() {
    return idpApi.get('/health');
  },

  /**
   * Upload document to IDP service
   * @param {File} file - PDF file to upload
   * @returns {Promise} Upload response with job_id, s3_bucket, s3_key
   */
  async uploadDocument(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    return idpApi.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  /**
   * Process document for portal
   * @param {Object} params - Processing parameters
   * @param {string} params.job_id - Job ID from upload
   * @param {string} params.s3_bucket - S3 bucket name
   * @param {string} params.s3_key - S3 object key
   * @returns {Promise} Portal-formatted extraction response
   */
  async processDocumentForPortal(params) {
    return idpApi.post('/api/process-document-for-portal', params);
  },

  /**
   * Get job status
   * @param {string} jobId - Job ID to check
   * @returns {Promise} Job status response
   */
  async getJobStatus(jobId) {
    return idpApi.get(`/api/jobs/${jobId}`);
  },

  /**
   * Poll for job completion
   * @param {string} jobId - Job ID to poll
   * @param {number} maxAttempts - Maximum polling attempts (default: 60)
   * @param {number} interval - Polling interval in ms (default: 1000)
   * @returns {Promise} Completed job response
   */
  async pollJobCompletion(jobId, maxAttempts = 60, interval = 1000) {
    let attempts = 0;
    
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          attempts++;
          const response = await this.getJobStatus(jobId);
          
          if (response.data.status === 'completed') {
            resolve(response);
          } else if (response.data.status === 'failed') {
            reject(new Error(response.data.error_message || 'Job processing failed'));
          } else if (attempts >= maxAttempts) {
            reject(new Error('Job processing timeout'));
          } else {
            // Continue polling
            setTimeout(poll, interval);
          }
        } catch (error) {
          reject(error);
        }
      };
      
      // Start polling
      poll();
    });
  }
};

// Export the axios instance for advanced usage
export { idpApi };