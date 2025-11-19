import React, { useState, useRef, useContext } from "react"; // eslint-disable-line no-unused-vars
import { v4 as uuidv4 } from "uuid";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Avatar } from "antd"; // Import Avatar
import { UserOutlined } from "@ant-design/icons";
import { postService } from "../../../services/postService";
import { useProfile } from "../../../contexts/ProfileContext";
import "../css/createPost.css";
import ListPost from "./ListPost";
import Sidebar from "../../../components/Sidebar";

const CreatePost = () => {
  const [postContent, setPostContent] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);
  const [postCount, setPostCount] = useState(0);
  const { profileData, loading } = useProfile();

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handlePost = async () => {
    if (!postContent.trim() && !selectedFile) {
      setError("Please write something or upload an image.");
      return;
    }

    setIsPosting(true);
    setError("");

    try {
      // BƯỚC 1: Tạo postId duy nhất
      const postId = uuidv4();
      let imageUrl = null;
      let imagePublicId = null;

      if (selectedFile) {
        // BƯỚC 2: Lấy chữ ký và các tham số từ backend
        const signData = await postService.getSignUploadUrl(postId);

        // BƯỚC 3: Upload ảnh lên Cloudinary và nhận lại URL, Public ID
        const uploadResult = await postService.uploadImageToCloudinary(
          selectedFile,
          signData
        );
        imageUrl = uploadResult.imageUrl;
        imagePublicId = uploadResult.imagePublicId;
      }

      // BƯỚC 4 & 5: Gửi yêu cầu tạo bài đăng đến backend
      const postData = {
        postId,
        content: postContent,
        imageUrl,
        imagePublicId,
      };

      const newPost = await postService.createPost(postData); // eslint-disable-line no-unused-vars

      setPostContent("");
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      toast.success("Post created successfully!");
      setPostCount((prevCount) => prevCount + 1);
    } catch (err) {
      toast.error(
        err.message ||
          "An error occurred while creating the post. Please try again."
      );
    } finally {
      setIsPosting(false);
    }
  };

  if (loading) {
    return (
      <div className="create-post-container">
        <div className="content-area">
          <div className="post-card" style={{ opacity: 0.5 }}>
            <div className="card-header">
              <Avatar icon={<UserOutlined />} size={48} />
              <div className="user-info">
                <h4>Loading...</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="create-post-container">
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
      <div className="content-area">
        <Sidebar />
        <div className="post-card">
          <div className="card-header">
            <Avatar
              src={profileData?.avatarUrl}
              icon={<UserOutlined />}
              size={48}
              className="user-avatar"
            >
              {!profileData?.avatarUrl && profileData?.nickname
                ? profileData.nickname[0].toUpperCase()
                : null}
            </Avatar>
            <div className="user-info">
              <h4>{profileData?.nickname || profileData?.firstName || "Your Name"}</h4>
            </div>
          </div>
          <div className="post-form">
            <textarea
              className="post-textarea"
              placeholder="What's on your mind?"
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              disabled={isPosting}
            />
            {selectedFile && (
              <div className="file-preview">Selected: {selectedFile.name}</div>
            )}
            <div className="form-actions">
              <button
                type="button"
                className="upload-btn"
                onClick={handleUploadClick}
                disabled={isPosting}
              >
                Upload Image
              </button>
              <button
                className="post-btn"
                onClick={handlePost}
                disabled={isPosting || (!postContent.trim() && !selectedFile)}
              >
                {isPosting ? "Posting..." : "Post"}
              </button>
            </div>
            <input
              type="file"
              accept="image/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </div>
        </div>
        {error && <p className="error-message">{error}</p>}
        <ListPost postCount={postCount} />
      </div>
    </div>
  );
};

export default CreatePost;
