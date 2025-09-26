import axios from 'axios';

// Create axios instance for Media API
const mediaAxios = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || 'https://localhost:7127/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor to add JWT token
mediaAxios.interceptors.request.use(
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

const mediaService = {
  // Get upload configuration from backend (for signed upload)
  getUploadConfig: async () => {
    try {
      const response = await mediaAxios.post('/Media/sign-upload');
      return response.data;
    } catch (error) {
      console.error('Get upload config error:', error);
      throw error.response?.data || error.message;
    }
  },

  // Upload avatar using signed upload
  uploadAvatar: async (file) => {
    try {
      // Get signed configuration from backend
      const config = await mediaService.getUploadConfig();
      
      // Create form data for signed upload
      const formData = new FormData();
      formData.append('file', file);
      formData.append('signature', config.signature);
      formData.append('upload_preset', config.uploadPreset);
      formData.append('folder', config.folder);
      formData.append('public_id', config.publicId);
      formData.append('overwrite', 'true');
      formData.append('api_key', config.apiKey);
      formData.append('timestamp', config.timestamp);
      
      // Upload to Cloudinary
      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`;
      const response = await axios.post(cloudinaryUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      return {
        avatarUrl: response.data.secure_url,
        avatarPublicId: response.data.public_id
      };
    } catch (error) {
      console.error('Avatar upload failed:', error.response?.data || error.message);
      throw error;
    }
  }
};

export default mediaService;