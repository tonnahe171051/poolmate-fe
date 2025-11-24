import React, { useState, useEffect } from "react";
import { Avatar, Button, Card, Tag, Input, message, Upload, Select } from "antd";
import {
  EditOutlined,
  UserOutlined,
  TrophyOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import ReactCountryFlag from "react-country-flag";
import { useAuth } from "../../contexts/AuthContext";
import { useProfile } from "../../contexts/ProfileContext";
import { profileService, mediaService, playerService, fargoService } from "../../services";
import { COUNTRIES, getCountryByName, getCountryByCode } from "../../constants/countries";
import Sidebar from "../../components/Sidebar";
import "./profile.css";

const { Option } = Select;

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [playerProfile, setPlayerProfile] = useState(null);
  const [fargoData, setFargoData] = useState(null);
  const [loadingFargo, setLoadingFargo] = useState(false);
  const [userProfile, setUserProfile] = useState({
    firstName: "",
    lastName: "",
    nickname: "",
    city: "",
    country: "",
    avatarUrl: "",
    phoneNumber: "",
    email: "",
  });
  const { user } = useAuth();
  const { updateProfile: updateProfileContext } = useProfile();

  // Load profile data when component mounts
  useEffect(() => {
    const loadProfile = async () => {
      if (user) {
        try {
          setLoading(true);
          const profileData = await profileService.getProfile();
          // Convert country code to name for display, or keep as is if it's already a name
          const countryValue = profileData.country || "";
          const countryObj = getCountryByCode(countryValue) || getCountryByName(countryValue);
          
          setUserProfile({
            firstName: profileData.firstName || "",
            lastName: profileData.lastName || "",
            nickname: profileData.nickname || "",
            city: profileData.city || "",
            country: countryObj?.code || countryValue, // Store country code
            avatarUrl: profileData.avatarUrl || "",
            phoneNumber: profileData.phoneNumber || "",
            email: profileData.email || "",
          });
          
          // Load player profile
          await loadPlayerProfile();
        } catch (error) {
          console.error("Failed to load profile:", error);
          message.error("Không thể tải thông tin profile");
        } finally {
          setLoading(false);
        }
      }
    };

    loadProfile();
  }, [user]);

  // Load player profile and fargo data
  const loadPlayerProfile = async () => {
    try {
      const profiles = await playerService.getMyProfiles();
      if (profiles && profiles.length > 0) {
        const profile = profiles[0];
        setPlayerProfile(profile);
        
        // Load Fargo data if fargoId exists
        if (profile.fargoId) {
          loadFargoData(profile.fargoId);
        }
      }
    } catch (error) {
      console.error("Failed to load player profile:", error);
      // It's okay if player profile doesn't exist yet
    }
  };

  const loadFargoData = async (fargoId) => {
    try {
      setLoadingFargo(true);
      const data = await fargoService.getPlayerByFargoId(fargoId);
      setFargoData(data);
    } catch (error) {
      console.error("Failed to load Fargo data:", error);
    } finally {
      setLoadingFargo(false);
    }
  };

  // Validation function
  const validateForm = () => {
    const errors = {};

    // No required fields in edit mode - all fields are optional
    // Only validate phone number format if provided
    if (userProfile.phoneNumber.trim()) {
      // Check if it's only whitespace
      if (userProfile.phoneNumber.trim().length === 0) {
        errors.phoneNumber = 'Phone number cannot be only whitespace';
      } else {
        // Match backend regex: optional '+' followed by 10-15 digits
        const phoneRegex = /^\+?\d{10,15}$/;
        if (!phoneRegex.test(userProfile.phoneNumber.trim())) {
          errors.phoneNumber = 'Invalid phone number. Must be 10-15 digits, optional leading \'+\'';
        }
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveProfile = async () => {
    // Validate form before saving
    if (!validateForm()) {
      message.error("Please fix validation errors before saving");
      return;
    }

    try {
      setLoading(true);
      await profileService.updateProfile(userProfile);

      // Update the ProfileContext so Header updates immediately
      updateProfileContext(userProfile);

      message.success("Cập nhật profile thành công!");
      setIsEditing(false);
      setValidationErrors({}); // Clear errors on success
    } catch (error) {
      console.error("Failed to update profile:", error);
      message.error("Không thể cập nhật profile");
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = () => {
    if (isEditing) {
      handleSaveProfile();
    } else {
      setIsEditing(true);
    }
  };

  const handleInputChange = (field, value) => {
    setUserProfile((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };

  // Handle avatar upload
  const handleAvatarUpload = async (file) => {
    // Validate file type
    const isImage = file.type.startsWith("image/");
    if (!isImage) {
      message.error("You can only upload image files!");
      return false;
    }

    // Validate file size (max 5MB)
    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error("Image must be smaller than 5MB!");
      return false;
    }

    try {
      setUploadingAvatar(true);

      // Upload to Cloudinary via backend
      const uploadResult = await mediaService.uploadAvatar(file);

      // Update user profile with new avatar
      const updatedProfile = {
        ...userProfile,
        avatarUrl: uploadResult.avatarUrl,
        avatarPublicId: uploadResult.avatarPublicId,
      };

      // Save to backend
      await profileService.updateProfile(updatedProfile);

      // Update local state
      setUserProfile(updatedProfile);

      // Update ProfileContext if available
      if (updateProfileContext) {
        updateProfileContext(updatedProfile);
      }

      message.success("Avatar uploaded successfully!");
    } catch (error) {
      console.error("Avatar upload failed:", error);
      message.error("Failed to upload avatar. Please try again.");
    } finally {
      setUploadingAvatar(false);
    }

    return false; // Prevent default upload
  };
  return (
    <div className="profile-page">
      <Sidebar />
      {/* Main Content */}
      <div className="profile-main">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-header-content">
            <span className="profile-title">MY PROFILE</span>
            <Button
              className="edit-btn"
              onClick={handleEditClick}
              loading={loading}
            >
              <EditOutlined /> {isEditing ? "Save" : "Edit"}
            </Button>
          </div>
        </div>

        {/* Profile Content */}
        <div className="profile-content">
          {/* Left Side - Main Profile Info */}
          <div className="profile-main-info">
            <Card className="profile-card">
              <div className="avatar-section">
                <Avatar
                  size={100}
                  src={userProfile.avatarUrl || "/api/placeholder/100/100"}
                  className="profile-avatar"
                  icon={!userProfile.avatarUrl && <UserOutlined />}
                />
                <Upload
                  beforeUpload={handleAvatarUpload}
                  showUploadList={false}
                  accept="image/*"
                >
                  <Button
                    className="upload-btn"
                    icon={<UploadOutlined />}
                    loading={uploadingAvatar}
                    disabled={uploadingAvatar}
                  >
                    {uploadingAvatar ? "Uploading..." : "Upload Photo"}
                  </Button>
                </Upload>
              </div>

              <div className="profile-form">
                <div className="form-group">
                  <label>First Name</label>
                  {isEditing ? (
                    <>
                      <Input
                        value={userProfile.firstName}
                        onChange={(e) =>
                          handleInputChange("firstName", e.target.value)
                        }
                        placeholder="Enter your first name"
                        className={validationErrors.firstName ? "error" : ""}
                      />
                      {validationErrors.firstName && (
                        <div className="validation-error">
                          {validationErrors.firstName}
                        </div>
                      )}
                    </>
                  ) : (
                    <div
                      className={`form-value ${
                        !userProfile.firstName ? "empty" : ""
                      }`}
                    >
                      {userProfile.firstName || "Not provided"}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label>Last Name</label>
                  {isEditing ? (
                    <>
                      <Input
                        value={userProfile.lastName}
                        onChange={(e) =>
                          handleInputChange("lastName", e.target.value)
                        }
                        placeholder="Enter your last name"
                        className={validationErrors.lastName ? "error" : ""}
                      />
                      {validationErrors.lastName && (
                        <div className="validation-error">
                          {validationErrors.lastName}
                        </div>
                      )}
                    </>
                  ) : (
                    <div
                      className={`form-value ${
                        !userProfile.lastName ? "empty" : ""
                      }`}
                    >
                      {userProfile.lastName || "Not provided"}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <div
                    className={`form-value ${
                      !userProfile.email ? "empty" : ""
                    }`}
                  >
                    {userProfile.email || "Not provided"}
                  </div>
                </div>

                <div className="form-group">
                  <label>Phone Number</label>
                  {isEditing ? (
                    <>
                      <Input
                        value={userProfile.phoneNumber}
                        onChange={(e) =>
                          handleInputChange("phoneNumber", e.target.value)
                        }
                        placeholder="Enter your phone number (e.g., 0901234567)"
                        className={validationErrors.phoneNumber ? "error" : ""}
                      />
                      {validationErrors.phoneNumber && (
                        <div className="validation-error">
                          {validationErrors.phoneNumber}
                        </div>
                      )}
                    </>
                  ) : (
                    <div
                      className={`form-value ${
                        !userProfile.phoneNumber ? "empty" : ""
                      }`}
                    >
                      {userProfile.phoneNumber || "Not provided"}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label>Nickname</label>
                  {isEditing ? (
                    <>
                      <Input
                        value={userProfile.nickname}
                        onChange={(e) =>
                          handleInputChange("nickname", e.target.value)
                        }
                        placeholder="Enter your nickname"
                        className={validationErrors.nickname ? "error" : ""}
                      />
                      {validationErrors.nickname && (
                        <div className="validation-error">
                          {validationErrors.nickname}
                        </div>
                      )}
                    </>
                  ) : (
                    <div
                      className={`form-value ${
                        !userProfile.nickname ? "empty" : ""
                      }`}
                    >
                      {userProfile.nickname || "Not provided"}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label>City</label>
                  {isEditing ? (
                    <>
                      <Input
                        value={userProfile.city}
                        onChange={(e) =>
                          handleInputChange("city", e.target.value)
                        }
                        placeholder="Enter your city"
                        className={validationErrors.city ? "error" : ""}
                      />
                      {validationErrors.city && (
                        <div className="validation-error">
                          {validationErrors.city}
                        </div>
                      )}
                    </>
                  ) : (
                    <div
                      className={`form-value ${
                        !userProfile.city ? "empty" : ""
                      }`}
                    >
                      {userProfile.city || "Not provided"}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label>Country</label>
                  {isEditing ? (
                    <>
                      <Select
                        value={userProfile.country}
                        onChange={(value) =>
                          handleInputChange("country", value)
                        }
                        placeholder="Select your country"
                        className={validationErrors.country ? "error" : ""}
                        showSearch
                        filterOption={(input, option) =>
                          option.children[1].toLowerCase().indexOf(input.toLowerCase()) >= 0
                        }
                        style={{ width: '100%' }}
                      >
                        {COUNTRIES.map((country) => (
                          <Option key={country.code} value={country.code}>
                            <span style={{ marginRight: 8 }}>
                              <ReactCountryFlag 
                                countryCode={country.code} 
                                svg 
                                style={{ width: '20px', height: '15px' }}
                              />
                            </span>
                            {country.name}
                          </Option>
                        ))}
                      </Select>
                      {validationErrors.country && (
                        <div className="validation-error">
                          {validationErrors.country}
                        </div>
                      )}
                    </>
                  ) : (
                    <div
                      className={`form-value ${
                        !userProfile.country ? "empty" : ""
                      }`}
                    >
                      {userProfile.country ? (
                        <span>
                          <span style={{ marginRight: 8 }}>
                            <ReactCountryFlag 
                              countryCode={userProfile.country} 
                              svg 
                              style={{ width: '20px', height: '15px' }}
                            />
                          </span>
                          {getCountryByCode(userProfile.country)?.name || userProfile.country}
                        </span>
                      ) : (
                        "Not provided"
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Removed About Card */}
          </div>

          {/* Right Side - Expertise Info */}
          <div className="profile-expertise">
            <Card className="expertise-card">
              <div className="fargorate-section">
                <h4>FargoRate</h4>
                {loadingFargo ? (
                  <div className="fargorate-loading">Loading...</div>
                ) : fargoData ? (
                  <div className="fargorate-value">{fargoData.rating || "N/A"}</div>
                ) : (
                  <div className="fargorate-value">N/A</div>
                )}
                {playerProfile?.fargoId && (
                  <div className="fargorate-id">ID: {playerProfile.fargoId}</div>
                )}
              </div>

              <div className="ratings-section">
                <h4>Robustness</h4>
                {loadingFargo ? (
                  <div className="robustness-loading">Loading...</div>
                ) : fargoData ? (
                  <div className="robustness-value">{fargoData.robustness || "0"}</div>
                ) : (
                  <div className="robustness-value">0</div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
