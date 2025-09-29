import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_BACKEND_URL || "https://localhost:7127/api",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * BƯỚC 2: Lấy chữ ký (signed URL) và các tham số để upload ảnh.
 * @param {string} postId - ID duy nhất của bài đăng.
 * @returns {Promise<object>} - Promise chứa dữ liệu Cloudinary trả về (signature, timestamp, api_key...).
 */
const getSignUploadUrl = async (postId) => {
  try {
    const response = await api.post(`/Media/sign-post-image-upload/${postId}`);
    return response.data;
  } catch (error) {
    console.error("Error getting upload signature:", error);
    throw error;
  }
};

/**
 * BƯỚC 3: Upload ảnh trực tiếp lên Cloudinary.
 * @param {File} file - File ảnh người dùng đã chọn.
 * @param {object} signData - Dữ liệu chữ ký nhận được từ backend.
 * @returns {Promise<object>} - Promise chứa thông tin ảnh từ Cloudinary (secure_url, public_id).
 */
const uploadImageToCloudinary = async (file, signData) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("signature", signData.signature);
  // formData.append("upload_preset", signData.uploadPreset);
  formData.append("folder", signData.folder);
  formData.append("public_id", signData.publicId);
  formData.append("overwrite", "true");
  formData.append("api_key", signData.apiKey);
  formData.append("timestamp", signData.timestamp);

  if (signData.uploadPreset) {
    formData.append("upload_preset", signData.uploadPreset);
  }

  try {
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`;

    const response = await axios.post(cloudinaryUrl, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return {
      imageUrl: response.data.secure_url,
      imagePublicId: response.data.public_id,
    };
  } catch (error) {
    console.error(
      "Error uploading image to Cloudinary:",
      error.response?.data || error.message
    );
    console.error("Error uploading image to Cloudinary:", error);
    throw error;
  }
};

/**
 * BƯỚC 5: Tạo bài đăng trong cơ sở dữ liệu.
 * @param {object} postData - Dữ liệu bài đăng { postId, content, imageUrl, imagePublicId }.
 * @returns {Promise<object>} - Promise chứa dữ liệu bài đăng đã được tạo.
 */
const createPost = async (postData) => {
  try {
    // Endpoint để tạo bài đăng
    const response = await api.post("/Post", postData);
    return response.data;
  } catch (error) {
    console.error("Error creating post:", error);
    throw error;
  }
};

const getMyPost = async () => {
  try {
    const response = await api.get("/Post/my-posts");
    return response.data;
  } catch (error) {
    console.error("Error get my post:", error);
    throw error;
  }
};

const getPostByUserId = async (userId) => {
  try {
    const response = await api.get(`/Post/user/${userId}`);
    return response.data;
  } catch (error) {
    console.error("Error get post:", error);
    throw error;
  }
};

const updatePost = async (postId, data) => {
  const { content, file } = data;
  if (file) {
    try {
      const signData = await getSignUploadUrl(postId);

      const cloudinaryResponse = await uploadImageToCloudinary(file, signData);

      const finalPostData = {
        content: content,
        imageUrl: cloudinaryResponse.imageUrl,
        imagePublicId: cloudinaryResponse.imagePublicId,
      };

      const response = await api.put(`/Post/${postId}`, finalPostData);
      return response.data;
    } catch (error) {
      console.error(`Error updating post ${postId} with image:`, error);
      throw error;
    }
  }
  else {
    try {
      const response = await api.put(`/Post/${postId}`, { content });
      return response.data;
    } catch (error) {
      console.error(`Error updating post ${postId}:`, error);
      throw error;
    }
  }
};

const deletePost = async (postId) => {
  try {
    const response = await api.delete(`/Post/${postId}`);
    return response.data;
  } catch (error) {
    console.error(`Error deleting post ${postId}:`, error);
    throw error;
  }
};

const toggleVisibility = async (postId) => {
  try {
    const response = await api.patch(`/Post/${postId}/toggle-visibility`);
    return response.data;
  } catch (error) {
    console.error(`Error toggling visibility for post ${postId}:`, error);
    throw error;
  }
};

export const postService = {
  getSignUploadUrl,
  uploadImageToCloudinary,
  createPost,
  getPostByUserId,
  getMyPost,
  updatePost,
  deletePost,
  toggleVisibility
};
