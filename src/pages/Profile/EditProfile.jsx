import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Input, Button, message, Select, Spin } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import CountryFlag from "../../components/common/CountryFlag";
import { profileService, playerService } from "../../services";
import { COUNTRIES, getCountryByCode } from "../../constants/countries";
import Sidebar from "../../components/Sidebar";
import "./editProfile.css";

const { Option } = Select;

const EditProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [playerProfile, setPlayerProfile] = useState(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    nickname: "",
    email: "",
    phoneNumber: "",
    city: "",
    country: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const profileData = await profileService.getProfile();
      
      setFormData({
        firstName: profileData.firstName || "",
        lastName: profileData.lastName || "",
        nickname: profileData.nickname || "",
        email: profileData.email || "",
        phoneNumber: profileData.phoneNumber || "",
        city: profileData.city || "",
        country: profileData.country || "",
      });
      
      // Load player profile for ID
      try {
        const profiles = await playerService.getMyProfiles();
        if (profiles && profiles.length > 0) {
          setPlayerProfile(profiles[0]);
        }
      } catch (error) {
        console.log("No player profile yet");
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
      message.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    // Validate phone number if provided
    if (formData.phoneNumber.trim()) {
      const phoneRegex = /^\+?\d{10,15}$/;
      if (!phoneRegex.test(formData.phoneNumber.trim())) {
        errors.phoneNumber = 'Invalid phone number. Must be 10-15 digits, optional leading \'+\'';
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      message.error("Please fix validation errors before saving");
      return;
    }

    try {
      setSaving(true);
      await profileService.updateProfile(formData);
      message.success("Profile updated successfully!");
      navigate("/profile");
    } catch (error) {
      console.error("Failed to update profile:", error);
      message.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear validation error for this field
    if (validationErrors[field]) {
      setValidationErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  const handleBack = () => {
    navigate("/profile");
  };

  if (loading) {
    return (
      <div className="edit-profile-page">
        <Sidebar />
        <div className="edit-profile-main">
          <div className="loading-container">
            <Spin size="large" />
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-profile-page edit-profile-page-custom">
      <Sidebar />
      
      <div className="edit-profile-main">
        {/* Header */}
        <div className="edit-profile-header">
          <div className="header-content">
            <span className="header-title">PROFILE SETTINGS</span>
            {playerProfile && (
              <span className="profile-id">ID: {playerProfile.playerId}</span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="edit-profile-content">
          <Card className="edit-profile-card">
            <Button
              className="back-btn"
              icon={<ArrowLeftOutlined />}
              onClick={handleBack}
            >
              Back to Profile
            </Button>

            <div className="form-section">
              {/* First Name */}
              <div className="form-group">
                <label className="required">First Name:</label>
                <Input
                  value={formData.firstName}
                  onChange={(e) => handleInputChange("firstName", e.target.value)}
                  placeholder="FPT"
                  className={validationErrors.firstName ? "error" : ""}
                />
                {validationErrors.firstName && (
                  <div className="validation-error">{validationErrors.firstName}</div>
                )}
              </div>

              {/* Last Name */}
              <div className="form-group">
                <label className="required">Last Name:</label>
                <Input
                  value={formData.lastName}
                  onChange={(e) => handleInputChange("lastName", e.target.value)}
                  placeholder="SEP490"
                  className={validationErrors.lastName ? "error" : ""}
                />
                {validationErrors.lastName && (
                  <div className="validation-error">{validationErrors.lastName}</div>
                )}
              </div>

              {/* Nickname */}
              <div className="form-group">
                <label>Nickname:</label>
                <Input
                  value={formData.nickname}
                  onChange={(e) => handleInputChange("nickname", e.target.value)}
                  placeholder="Enter nickname"
                />
              </div>

              {/* Email Address */}
              <div className="form-group">
                <label>Email Address:</label>
                <Input
                  value={formData.email}
                  disabled
                  className="email-input"
                />
              </div>

              {/* City */}
              <div className="form-group">
                <label>City:</label>
                <Input
                  value={formData.city}
                  onChange={(e) => handleInputChange("city", e.target.value)}
                  placeholder="Hanoi"
                />
              </div>

              {/* Country */}
              <div className="form-group">
                <label className="required">Country:</label>
                <Select
                  value={formData.country}
                  onChange={(value) => handleInputChange("country", value)}
                  placeholder="Select country"
                  showSearch
                  filterOption={(input, option) =>
                    option.children[1].toLowerCase().indexOf(input.toLowerCase()) >= 0
                  }
                  className="country-select"
                >
                  {COUNTRIES.map((country) => (
                    <Option key={country.code} value={country.code}>
                      <span style={{ marginRight: 8 }}>
                        <CountryFlag 
                          countryCode={country.code} 
                          size="small"
                          showTooltip={false}
                        />
                      </span>
                      {country.name}
                    </Option>
                  ))}
                </Select>
              </div>

              {/* Fargo Rating - Read only, get from API */}
              <div className="form-group">
                <label>Fargo Rating:</label>
                <div className="fargo-rating-group">
                  <Input
                    placeholder="Fargo Rating"
                    disabled
                    className="fargo-input"
                  />
                  <Button className="get-fargo-btn">Get My Fargo</Button>
                </div>
              </div>

              {/* Fargo ID - Read only */}
              <div className="form-group">
                <label>Fargo ID:</label>
                <Input
                  placeholder="Fargo ID"
                  disabled
                  className="fargo-id-input"
                />
              </div>

              {/* Phone Number */}
              <div className="form-group">
                <label>Phone Number:</label>
                <Input
                  value={formData.phoneNumber}
                  onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                  placeholder="Phone Number"
                  className={validationErrors.phoneNumber ? "error" : ""}
                />
                {validationErrors.phoneNumber && (
                  <div className="validation-error">{validationErrors.phoneNumber}</div>
                )}
              </div>

              {/* Update Button */}
              <div className="form-actions">
                <Button
                  type="primary"
                  className="update-btn"
                  onClick={handleSave}
                  loading={saving}
                >
                  Update profile
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
