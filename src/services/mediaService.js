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
      
      // Check if it's a connection error
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        throw new Error('Backend server is not running. Please start the backend server first.');
      }
      
      throw error.response?.data || error.message;
    }
  },

  // Get flyer upload configuration from backend
  getFlyerUploadConfig: async (flyerId) => {
    try {
      const response = await mediaAxios.post(`/Media/sign-flyer-upload/${flyerId}`);
      return response.data;
    } catch (error) {
      console.error('Get flyer upload config error:', error);
      
      // Check if it's a connection error
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        throw new Error('Backend server is not running. Please start the backend server first.');
      }
      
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
  },

 // Upload tournament flyer using signed upload  (BẮT BUỘC có tournamentId)
uploadFlyer: async (file, tournamentId) => {
  try {
    if (!tournamentId) {
      throw new Error('Missing tournamentId when uploading flyer. Please create the tournament first.');
    }

    // Lấy cấu hình đã ký từ backend (nên trả publicId cố định: tournaments/{id}/flyer)
    const config = await mediaService.getFlyerUploadConfig(tournamentId);
    console.log('Flyer upload config:', config);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', config.apiKey);
    formData.append('timestamp', config.timestamp);
    formData.append('signature', config.signature);

    if (config.folder)       formData.append('folder', config.folder);
    if (config.publicId)     formData.append('public_id', config.publicId);
    if (config.uploadPreset) formData.append('upload_preset', config.uploadPreset);

    // Cho phép ghi đè. Không gửi 'invalidate' nếu backend chưa ký nó.
    formData.append('overwrite', 'true');

    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${config.cloudName}/image/upload`;
    const response = await axios.post(cloudinaryUrl, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return {
      flyerUrl: response.data.secure_url,
      flyerPublicId: response.data.public_id
    };
  } catch (error) {
    const msg = error?.response?.data?.error?.message || error?.message;
    console.error('Flyer upload failed:', msg);
    throw new Error(msg);
  }
},

// Update tournament with flyer information
updateTournamentFlyer: async (tournamentId, flyerData) => {
  try {
    const response = await mediaAxios.patch(
      `/Tournaments/${tournamentId}/flyer`, 
      {
        flyerUrl: flyerData.flyerUrl,
        flyerPublicId: flyerData.flyerPublicId
      }
    );
    return response.data;
  } catch (error) {
    console.error('Update tournament flyer failed:', error);
    throw error.response?.data || error.message;
  }
}

};

export default mediaService;