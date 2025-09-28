import React, { useEffect, useState, useRef } from "react";
import {
  App as AntdApp,
  Spin,
  Avatar,
  Image,
  Empty,
  Dropdown,
  Button,
  Input,
} from "antd";
import {
  UserOutlined,
  MoreOutlined,
  UploadOutlined,
  EyeOutlined, // eslint-disable-line no-unused-vars
  EyeInvisibleOutlined, // eslint-disable-line no-unused-vars
} from "@ant-design/icons";
import { toast } from "react-toastify"; // Import toast
import "react-toastify/dist/ReactToastify.css"; // Import CSS cho toast
import { postService } from "../../../services/postService";
import "../css/listPost.css";
import formatTimeAgo from "../../../utils/formatTime"; // eslint-disable-line no-unused-vars

const { TextArea } = Input;

const ListPost = ({ postCount }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editingContent, setEditingContent] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateTrigger, setUpdateTrigger] = useState(0);
  const { modal } = AntdApp.useApp();

  const [editingFile, setEditingFile] = useState(null);
  const editFileInputRef = useRef(null);

  useEffect(() => {
    const fetchMyPosts = async () => {
      try {
        const myPosts = await postService.getMyPost();
        setPosts(myPosts);
        setError(null);
      } catch (err) {
        setError("Failed to load your posts. Please try again later.")
      } finally {
        setLoading(false);
      }
    };

    fetchMyPosts();
  }, [postCount, updateTrigger]);

  const handleEditStart = (post) => {
    setEditingPostId(post.id);
    setEditingContent(post.content);
  };

  const handleEditCancel = () => {
    setEditingPostId(null);
    setEditingContent("");
    setEditingFile(null);
    if (editFileInputRef.current) {
      editFileInputRef.current.value = "";
    }
  };

  const handleEditFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setEditingFile(event.target.files[0]);
    }
  };

  const handleUpdateSave = async () => {
    if (!editingContent.trim()) {
      toast.error("Content cannot be empty.");
      return;
    }
    setIsUpdating(true);
    try {
      const updateData = {
        content: editingContent,
        file: editingFile,
      };
      await postService.updatePost(editingPostId, updateData);

      setUpdateTrigger((prev) => prev + 1);
      toast.success("Post updated successfully!");
      handleEditCancel();
    } catch (err) {
      toast.error("Failed to update post.");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleToggleVisibility = async (postId) => {
    try {
      await postService.toggleVisibility(postId);
      toast.success("Post visibility updated successfully!");
      setUpdateTrigger((prev) => prev + 1);
    } catch (error) {
      toast.error("Failed to update post visibility.");
    }
  };

  const handleDeletePost = (postId) => {
    modal.confirm({
      title: "Are you sure you want to delete this post?",
      content: "This action cannot be undone.",
      okText: "Delete",
      okType: "danger",
      cancelText: "Cancel",
      onOk: async () => {
        try {
          await postService.deletePost(postId);
          toast.success("Post deleted successfully!");
          setUpdateTrigger((prev) => prev + 1);
        } catch (error) {
          toast.error("Failed to delete post.");
        }
      },
    });
  };

  const getMenuProps = (post) => ({
    items: [
      { key: "edit", label: "Edit Post" },
      {
        key: "toggle-visibility",
        label: post.isActive ? "Hide Post" : "Show Post",
      },
      { key: "delete", label: "Delete Post", danger: true },
    ],
    onClick: ({ key }) => {
      if (key === "edit") {
        handleEditStart(post);
      } else if (key === "delete") {
        handleDeletePost(post.id);
      } else if (key === "toggle-visibility") {
        handleToggleVisibility(post.id);
      }
    },
  });

  if (loading) {
    return (
      <div className="list-post-status">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return <div className="list-post-status error">{error}</div>;
  }

  return (
    <div className="list-post-container">
      {posts.length > 0 ? (
        posts.map((post) => (
          <div
            key={post.id}
            className={`post-item-card ${!post.isActive ? "post-hidden" : ""}`}
          >
            <div className="post-item-header">
              <Avatar
                src={post.userAvatar || null}
                icon={<UserOutlined />}
                size={48}
              />
              <div className="post-item-author-info">
                <span className="post-item-author-name">
                  {post.userNickname || post.userName}
                </span>
              </div>
              <div className="post-item-actions">
                <Dropdown
                  menu={getMenuProps(post)}
                  trigger={["click"]}
                  placement="bottomRight"
                >
                  <Button
                    type="text"
                    shape="circle"
                    icon={<MoreOutlined />}
                    className="post-item-menu-btn"
                  />
                </Dropdown>
              </div>
            </div>
            <div className="post-item-body">
              {editingPostId === post.id ? (
                // Giao diện khi đang chỉnh sửa
                <div className="post-edit-mode">
                  <TextArea
                    value={editingContent}
                    onChange={(e) => setEditingContent(e.target.value)}
                    autoSize={{ minRows: 3, maxRows: 10 }}
                  />

                  {/* --- GIAO DIỆN UPLOAD VÀ PREVIEW ẢNH --- */}
                  <div className="post-edit-image-container">
                    {editingFile && (
                      <div className="post-edit-image-preview">
                        <p>New image:</p>
                        <img
                          src={URL.createObjectURL(editingFile)}
                          alt="New preview"
                        />
                      </div>
                    )}
                    {!editingFile && post.imageUrl && (
                      <div className="post-edit-image-preview">
                        <p>Current image:</p>
                        <img src={post.imageUrl} alt="Current post" />
                      </div>
                    )}
                  </div>

                  <label
                    htmlFor={`file-upload-${post.id}`}
                    className="post-edit-upload-label"
                  >
                    <UploadOutlined />{" "}
                    {post.imageUrl || editingFile
                      ? "Change Image"
                      : "Upload Image"}
                  </label>
                  <input
                    id={`file-upload-${post.id}`}
                    type="file"
                    ref={editFileInputRef}
                    onChange={handleEditFileChange}
                    accept="image/*"
                    style={{ display: "none" }}
                  />
                  {/* --- KẾT THÚC GIAO DIỆN UPLOAD --- */}

                  <div className="post-edit-actions">
                    <Button onClick={handleEditCancel}>Cancel</Button>
                    <Button
                      type="primary"
                      onClick={handleUpdateSave}
                      loading={isUpdating}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                // Giao diện xem bình thường
                <>
                  {post.content && (
                    <p className="post-item-content">{post.content}</p>
                  )}
                  {post.imageUrl && (
                    <div className="post-item-image-wrapper">
                      <Image
                        src={post.imageUrl}
                        alt="Post content"
                        preview={post.isActive}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))
      ) : (
        <div className="list-post-status">
          <Empty description="You haven't posted anything yet." />
        </div>
      )}
    </div>
  );
};

export default ListPost;
