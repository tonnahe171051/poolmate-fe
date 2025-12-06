import { EditOutlined, UploadOutlined, UserOutlined } from "@ant-design/icons";
import { Avatar, Button, Card, Input, message, Select, Upload } from "antd";
import { useEffect, useState } from "react";
import ReactCountryFlag from "react-country-flag";
import Sidebar from "../../components/Sidebar";
import {
  COUNTRIES,
  getCountryByCode,
  getCountryByName,
} from "../../constants/countries";
import { useAuth } from "../../contexts/AuthContext";
import { useProfile } from "../../contexts/ProfileContext";
import {
  fargoService,
  mediaService,
  playerService,
  profileService,
} from "../../services";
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

  // Load profile data when component mounts
  useEffect(() => {
    const loadProfile = async () => {
      if (user) {
        try {
          setLoading(true);
          const profileData = await profileService.getProfile();
          // Convert country code to name for display, or keep as is if it's already a name
          const countryValue = profileData.country || "";
          const countryObj =
            getCountryByCode(countryValue) || getCountryByName(countryValue);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Validation function
  const validateForm = () => {
    const errors = {};

    // Validate FirstName (max 30 characters)
    if (userProfile.firstName.trim()) {
      if (userProfile.firstName.trim().length > 30) {
        errors.firstName = "First name cannot exceed 30 characters";
      }
    }

    // Validate LastName (max 30 characters)
    if (userProfile.lastName.trim()) {
      if (userProfile.lastName.trim().length > 30) {
        errors.lastName = "Last name cannot exceed 30 characters";
      }
    }

    // Validate Nickname (max 30 characters)
    if (userProfile.nickname.trim()) {
      if (userProfile.nickname.trim().length > 30) {
        errors.nickname = "Nickname cannot exceed 30 characters";
      }
    }

    // Validate phone number if provided
    // Backend regex: ^[\d\s\-\+\(\)]{7,20}$
    if (userProfile.phoneNumber.trim()) {
      const phoneRegex = /^[\d\s\-+()]{7,20}$/;
      const cleanPhone = userProfile.phoneNumber.replace(/[\s\-()]/g, "");

      if (!phoneRegex.test(userProfile.phoneNumber) || cleanPhone.length < 7) {
        errors.phoneNumber =
          "Invalid phone format. Use 7-20 characters (digits, spaces, hyphens, +, parentheses). Example: +84 (90) 123-4567";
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

    // Real-time validation for name fields
    const errors = { ...validationErrors };

    if (field === "firstName") {
      if (value.trim().length > 30) {
        errors.firstName = "First name cannot exceed 30 characters";
      } else {
        errors.firstName = null;
      }
    }

    if (field === "lastName") {
      if (value.trim().length > 50) {
        errors.lastName = "Last name cannot exceed 50 characters";
      } else {
        errors.lastName = null;
      }
    }

    if (field === "nickname") {
      if (value.trim().length > 50) {
        errors.nickname = "Nickname cannot exceed 50 characters";
      } else {
        errors.nickname = null;
      }
    }

    if (field === "phoneNumber") {
      if (value.trim()) {
        const phoneRegex = /^[\d\s\-+()]{7,20}$/;
        const cleanPhone = value.replace(/[\s\-()]/g, "");
        if (!phoneRegex.test(value) || cleanPhone.length < 7) {
          errors.phoneNumber =
            "Invalid phone format. Use 7-20 characters (digits, spaces, hyphens, +, parentheses). Example: +84 (90) 123-4567";
        } else {
          errors.phoneNumber = null;
        }
      } else {
        errors.phoneNumber = null;
      }
    }

    setValidationErrors(errors);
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
    <div className="profile-page-wrapper">
      <Sidebar />
      {/* Main Content */}
      <div className="profile-main-wrapper">
        {/* Profile Header */}
        <div className="profile-header-wrapper">
          <div className="profile-header-content-wrapper">
            <span className="profile-title-wrapper">MY PROFILE</span>
            <Button
              className="profile-edit-btn"
              onClick={handleEditClick}
              loading={loading}
            >
              <EditOutlined /> {isEditing ? "Save" : "Edit"}
            </Button>
          </div>
        </div>

        {/* Profile Content */}
        <div className="profile-content-wrapper">
          {/* Left Side - Main Profile Info */}
          <div className="profile-main-info-wrapper">
            <Card className="profile-card-wrapper">
              <div className="profile-avatar-section">
                <Avatar
                  size={100}
                  src={userProfile.avatarUrl || "/api/placeholder/100/100"}
                  className="profile-avatar-img"
                  icon={!userProfile.avatarUrl && <UserOutlined />}
                />
                <Upload
                  beforeUpload={handleAvatarUpload}
                  showUploadList={false}
                  accept="image/*"
                >
                  <Button
                    className="profile-upload-btn"
                    icon={<UploadOutlined />}
                    loading={uploadingAvatar}
                    disabled={uploadingAvatar}
                  >
                    {uploadingAvatar ? "Uploading..." : "Upload Photo"}
                  </Button>
                </Upload>
              </div>

              <div className="profile-form-wrapper">
                <div className="profile-form-group">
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
                        maxLength={30}
                      />
                      {validationErrors.firstName && (
                        <div className="profile-validation-error">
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

                <div className="profile-form-group">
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
                        maxLength={30}
                      />
                      {validationErrors.lastName && (
                        <div className="profile-validation-error">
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

                <div className="profile-form-group">
                  <label>Email</label>
                  <div
                    className={`form-value ${
                      !userProfile.email ? "empty" : ""
                    }`}
                  >
                    {userProfile.email || "Not provided"}
                  </div>
                </div>

                <div className="profile-form-group">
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
                        <div className="profile-validation-error">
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

                <div className="profile-form-group">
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
                        maxLength={30}
                      />
                      {validationErrors.nickname && (
                        <div className="profile-validation-error">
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

                <div className="profile-form-group">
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
                        <div className="profile-validation-error">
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

                <div className="profile-form-group">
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
                          option.children[1]
                            .toLowerCase()
                            .indexOf(input.toLowerCase()) >= 0
                        }
                        style={{ width: "100%" }}
                      >
                        {COUNTRIES.map((country) => (
                          <Option key={country.code} value={country.code}>
                            <span style={{ marginRight: 8 }}>
                              <ReactCountryFlag
                                countryCode={country.code}
                                svg
                                style={{ width: "20px", height: "15px" }}
                              />
                            </span>
                            {country.name}
                          </Option>
                        ))}
                      </Select>
                      {validationErrors.country && (
                        <div className="profile-validation-error">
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
                              style={{ width: "20px", height: "15px" }}
                            />
                          </span>
                          {getCountryByCode(userProfile.country)?.name ||
                            userProfile.country}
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
          <div className="profile-expertise-wrapper">
            <Card className="profile-expertise-card">
              <div className="profile-fargorate-section">
                <h4>FargoRate</h4>
                {loadingFargo ? (
                  <div className="profile-fargorate-loading">Loading...</div>
                ) : fargoData ? (
                  <div className="profile-fargorate-value">
                    {fargoData.rating || "N/A"}
                  </div>
                ) : (
                  <div className="profile-fargorate-value">N/A</div>
                )}
                {playerProfile?.fargoId && (
                  <div className="profile-fargorate-id">
                    ID: {playerProfile.fargoId}
                  </div>
                )}
              </div>

              <div className="profile-ratings-section">
                <h4>Robustness</h4>
                {loadingFargo ? (
                  <div className="profile-robustness-loading">Loading...</div>
                ) : fargoData ? (
                  <div className="profile-robustness-value">
                    {fargoData.robustness || "0"}
                  </div>
                ) : (
                  <div className="profile-robustness-value">0</div>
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
