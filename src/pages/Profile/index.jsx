import React, { useState } from 'react';
import { Avatar, Button, Card, Tag } from 'antd';
import { EditOutlined, UserOutlined, MessageOutlined, FileTextOutlined, TrophyOutlined } from '@ant-design/icons';
import './profile.css';

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    phone: '',
    nickname: '',
    about: ''
  });

  const handleEditClick = () => {
    if (!isEditing) {
      // Set default values when starting to edit
      setUserInfo({
        name: 'Dat',
        email: 'siddxd@growthx.com',
        phone: '+91 49652845732',
        nickname: 'Sid123',
        about: 'Lorem ipsum dolor sit amet consectetur. Erat auctor a aliquam vel congue luctus. Leo diam cras neque mauris ac arcu elit ipsum dolor sit amet consectetur.'
      });
    }
    setIsEditing(!isEditing);
  };
  return (
    <div className="profile-page">
      {/* Sidebar Navigation */}
      <div className="profile-sidebar">
        <div className="sidebar-header">
          <div className="sidebar-header-item active">
            <UserOutlined className="sidebar-icon key-icon" />
            <span className="sidebar-text dashboard-text">Dashboard</span>
          </div>
        </div>
        
        <div className="sidebar-menu">
          <div className="sidebar-item active">
            <UserOutlined className="sidebar-icon" />
            <span className="sidebar-text">Profile</span>
            <span className="chevron">›</span>
          </div>
          <div className="sidebar-item">
            <MessageOutlined className="sidebar-icon" />
            <span className="sidebar-text">Social Feed</span>
            <span className="chevron">›</span>
          </div>
          <div className="sidebar-item">
            <FileTextOutlined className="sidebar-icon" />
            <span className="sidebar-text">Activities & stats</span>
            <span className="chevron">›</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="profile-main">

        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-header-content">
            <span className="profile-title">MY PROFILE</span>
            <Button className="edit-btn" onClick={handleEditClick}>
              <EditOutlined /> {isEditing ? 'Save' : 'Edit'}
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
                  src="/api/placeholder/100/100"
                  className="profile-avatar"
                />
                <Button className="upload-btn">Upload Photo</Button>
              </div>

              <div className="profile-form">
                <div className="form-group">
                  <label>Your Name</label>
                  <div className={`form-value ${!userInfo.name ? 'empty' : ''}`}>
                    {userInfo.name || 'Not provided'}
                  </div>
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <div className={`form-value ${!userInfo.email ? 'empty' : ''}`}>
                    {userInfo.email || 'Not provided'}
                  </div>
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <div className={`form-value ${!userInfo.phone ? 'empty' : ''}`}>
                    {userInfo.phone || 'Not provided'}
                  </div>
                </div>
                <div className="form-group">
                  <label>Nickname</label>
                  <div className={`form-value ${!userInfo.nickname ? 'empty' : ''}`}>
                    {userInfo.nickname || 'Not provided'}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="about-card">
              <h3 className="about-title">About <span className="name-highlight">{userInfo.name || 'User'}</span></h3>
              <p className="about-text">
                {userInfo.about || 'No information provided yet. Click Edit to add your information.'}
              </p>
            </Card>
          </div>

          {/* Right Side - Expertise Info */}
          <div className="profile-expertise">
            <Card className="expertise-card">
              <div className="expertise-section">
                <h4>Expertise In</h4>
                <Tag className="expertise-tag">
                  <TrophyOutlined className="trophy-icon" />
                  8 Ball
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
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;