import React, { useState, useEffect } from "react";
import { Avatar, Button, Card, Tag, Input, message, Upload, Select, Spin, Tabs } from "antd";
import {
  EditOutlined,
  UserOutlined,
  TrophyOutlined,
  UploadOutlined,
  IdcardOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import ReactCountryFlag from "react-country-flag";
import { useAuth } from "../../contexts/AuthContext";
import { useProfile } from "../../contexts/ProfileContext";
import { profileService, mediaService } from "../../services";
import { COUNTRIES, getCountryByName } from "../../constants/countries";
import Sidebar from "../../components/Sidebar";
import {
  ClaimablePlayersAlert,
  MyPlayersList,
  UnclaimConfirmModal,
} from "../../components/PlayerClaim";
import { usePlayerClaim } from "../../hooks/usePlayerClaim";
import "./profile.css";

const { Option } = Select;

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [unclaimModalVisible, setUnclaimModalVisible] = useState(false);
  const [selectedPlayerToUnclaim, setSelectedPlayerToUnclaim] = useState(null);
  const [activeTab, setActiveTab] = useState("myProfile");
  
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


  const {
    claimablePlayers,
    myPlayers,
    loading: claimLoading,
    claimLoading: claimButtonLoading,
    unclaimLoading,
    handleClaimPlayer,
    handleUnclaimPlayer,
    fetchClaimablePlayers,
    fetchMyPlayers,
  } = usePlayerClaim(false); 

  useEffect(() => {
    if (activeTab === "playerProfiles") {
      const loadPlayerData = async () => {
        await Promise.all([
          fetchClaimablePlayers(),
          fetchMyPlayers(),
        ]);
      };
      loadPlayerData();
    }
  }, [activeTab, fetchClaimablePlayers, fetchMyPlayers]);

  useEffect(() => {
    const loadProfile = async () => {
      if (user) {
        try {
          setLoading(true);
          const profileData = await profileService.getProfile();
          setUserProfile({
            firstName: profileData.firstName || "",
            lastName: profileData.lastName || "",
            nickname: profileData.nickname || "",
            city: profileData.city || "",
            country: profileData.country || "",
            avatarUrl: profileData.avatarUrl || "",
            phoneNumber: profileData.phoneNumber || "",
            email: profileData.email || "",
          });
        } catch (error) {
          console.error("Failed to load profile:", error);
          message.error("Unable to load profile information");
        } finally {
          setLoading(false);
        }
      }
    };

    loadProfile();
  }, [user]);

  // Validation function
  const validateForm = () => {
    const errors = {};
    if (userProfile.phoneNumber.trim()) {
      if (userProfile.phoneNumber.trim().length === 0) {
        errors.phoneNumber = 'Phone number cannot be only whitespace';
      } else {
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
    if (!validateForm()) {
      message.error("Please fix validation errors before saving");
      return;
    }

    try {
      setLoading(true);
      await profileService.updateProfile(userProfile);
      updateProfileContext(userProfile);

      message.success("Profile updated successfully!");
      setIsEditing(false);
      setValidationErrors({}); 
    } catch (error) {
      console.error("Failed to update profile:", error);
      message.error("Unable to update profile");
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

    if (validationErrors[field]) {
      setValidationErrors((prev) => ({
        ...prev,
        [field]: null,
      }));
    }
  };


  const handleAvatarUpload = async (file) => {

    const isImage = file.type.startsWith("image/");
    if (!isImage) {
      message.error("You can only upload image files!");
      return false;
    }

    const isLt5M = file.size / 1024 / 1024 < 5;
    if (!isLt5M) {
      message.error("Image must be smaller than 5MB!");
      return false;
    }

    try {
      setUploadingAvatar(true);
      const uploadResult = await mediaService.uploadAvatar(file);
      const updatedProfile = {
        ...userProfile,
        avatarUrl: uploadResult.avatarUrl,
        avatarPublicId: uploadResult.avatarPublicId,
      };
      await profileService.updateProfile(updatedProfile);
      setUserProfile(updatedProfile);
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

    return false; 
  };

  const handleUnclaimClick = (player) => {
    setSelectedPlayerToUnclaim(player);
    setUnclaimModalVisible(true);
  };

  const confirmUnclaim = async () => {
    if (selectedPlayerToUnclaim) {
      try {
        await handleUnclaimPlayer(selectedPlayerToUnclaim.id);
        setUnclaimModalVisible(false);
        setSelectedPlayerToUnclaim(null);
      } catch (error) {
        console.error("Error during unclaim confirmation:", error);
      }
    }
  };

  const cancelUnclaim = () => {
    setUnclaimModalVisible(false);
    setSelectedPlayerToUnclaim(null);
  };

  return (
    <div className="profile-page">
      <Sidebar />
      <div className="profile-main">
        <div className="profile-header">
          <div className="profile-header-content">
            <span className="profile-title">MY PROFILE</span>
            {activeTab === "myProfile" && (
              <Button
                className="edit-btn"
                onClick={handleEditClick}
                loading={loading}
              >
                <EditOutlined /> {isEditing ? "Save" : "Edit"}
              </Button>
            )}
          </div>
        </div>

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          className="profile-tabs"
          size="large"
          items={[
            {
              key: "myProfile",
              label: (
                <span>
                  <IdcardOutlined /> My Profile
                </span>
              ),
              children: (
                <div className="profile-content">
                  <Card className="profile-unified-card">
                    <div className="profile-two-column-layout">
                      <div className="profile-left-column">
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
                          option.value.toLowerCase().indexOf(input.toLowerCase()) >= 0
                        }
                        style={{ width: '100%' }}
                      >
                        {COUNTRIES.map((country) => (
                          <Option key={country.code} value={country.name}>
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
                          {getCountryByName(userProfile.country) && (
                            <span style={{ marginRight: 8 }}>
                              <ReactCountryFlag 
                                countryCode={getCountryByName(userProfile.country)?.code} 
                                svg 
                                style={{ width: '20px', height: '15px' }}
                              />
                            </span>
                          )}
                          {userProfile.country}
                        </span>
                      ) : (
                        "Not provided"
                      )}
                    </div>
                  )}
                </div>
              </div>

              <Card className="about-card">
                <h3 className="about-title">
                  About{" "}
                  <span className="name-highlight">
                    {userProfile.firstName || user?.userName || "User"}
                  </span>
                </h3>
                <p className="about-text">
                  {userProfile.firstName && userProfile.lastName
                    ? `${userProfile.firstName} ${userProfile.lastName} from ${
                        userProfile.city || "Unknown"
                      }, ${userProfile.country || "Unknown"}. Nickname: ${
                        userProfile.nickname || "Not set"
                      }.`
                    : "No information provided yet. Click Edit to add your information."}
                </p>
              </Card>
            </div>

            {/* Right Column - Expertise Info */}
            <div className="profile-right-column">
              <div className="expertise-section">
                <h4>Expertise In</h4>
                <Tag className="expertise-tag">
                  <TrophyOutlined className="trophy-icon" />8 Ball
                </Tag>
              </div>

              <div className="fargorate-section">
                <h4>Fargorate id:</h4>
                <div className="fargorate-value">+91 49652845732</div>
              </div>

              <div className="ratings-section">
                <h4>Ratings</h4>
              </div>

              <div className="robustness-section">
                <h4>Robutness</h4>
              </div>
            </div>
          </div>
        </Card>
      </div>
              ),
            },
            {
              key: "playerProfiles",
              label: (
                <span>
                  <TeamOutlined /> Player Profiles
                </span>
              ),
              children: (
                <div className="profile-content player-profiles-tab">
                  {/* Player Claiming Section - Claimable Players Alert */}
                  {claimLoading ? (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                      <Spin tip="Loading profiles..." />
                    </div>
                  ) : (
                    <ClaimablePlayersAlert
                      players={claimablePlayers}
                      onClaim={handleClaimPlayer}
                      claimLoading={claimButtonLoading}
                    />
                  )}

                  {/* My Players List Section */}
                  <MyPlayersList
                    players={myPlayers}
                    onUnclaim={handleUnclaimClick}
                    unclaimLoading={unclaimLoading}
                  />
                </div>
              ),
            },
          ]}
        />

        {/* Unclaim Confirmation Modal */}
        <UnclaimConfirmModal
          visible={unclaimModalVisible}
          player={selectedPlayerToUnclaim}
          onConfirm={confirmUnclaim}
          onCancel={cancelUnclaim}
          loading={unclaimLoading[selectedPlayerToUnclaim?.id]}
        />
      </div>
    </div>
  );
};

export default Profile;
