import axios from 'axios';

// Tạo axios instance riêng cho Profile API
const profileAxios = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || 'https://localhost:7127/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Request interceptor để thêm JWT token
profileAxios.interceptors.request.use(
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

const profileService = {
  // Lấy thông tin profile hiện tại của user đang đăng nhập
  getProfile: async () => {
    try {
      const response = await profileAxios.get('/Profile/me');
      return response.data.data; // Trả về data từ response structure
    } catch (error) {
      console.error('Get profile error:', error);
      throw error.response?.data || error.message;
    }
  },

  // Cập nhật thông tin profile
  updateProfile: async (profileData) => {
    try {
      const response = await profileAxios.put('/Profile', {
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        nickname: profileData.nickname || '',
        city: profileData.city || '',
        country: profileData.country || '',
        avatarPublicId: profileData.avatarPublicId || '',
        avatarUrl: profileData.avatarUrl || '',
        phone: profileData.phoneNumber || '', // Backend expects 'phone' but we use 'phoneNumber' in frontend
      });
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error.response?.data || error.message;
    }
  },

  // Upload avatar (nếu cần)
  uploadAvatar: async (file) => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await profileAxios.post('/Profile/avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Upload avatar error:', error);
      throw error.response?.data || error.message;
    }
  }
};

export default profileService;