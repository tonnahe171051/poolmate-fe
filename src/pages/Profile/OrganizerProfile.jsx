import React, { useEffect, useState } from "react";
import { Card, Spin, Button, Empty, Tag } from "antd";
import {
  TeamOutlined,
  MailOutlined,
  FacebookOutlined,
  CheckCircleOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import { organizerService } from "../../services";
import { useAuth } from "../../contexts/AuthContext";
import "./organizerProfile.css";

const OrganizerProfile = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [organizerProfile, setOrganizerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadOrganizerProfile = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const profile = await organizerService.getOrganizerProfile();
        setOrganizerProfile(profile);
      } catch (err) {
        console.error("Failed to load organizer profile:", err);
        if (err.response?.status !== 404) {
          setError("Failed to load organizer profile. Please try again.");
        }
        setOrganizerProfile(null);
      } finally {
        setLoading(false);
      }
    };

    loadOrganizerProfile();
  }, [isAuthenticated]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleBecomeOrganizer = () => {
    navigate("/");
    // User can click "Become Organizer" button on home page
  };

  const handleGoToDashboard = () => {
    navigate("/dashboard");
  };

  if (!isAuthenticated) {
    return (
      <div className="organizer-profile-page">
        <Sidebar />
        <div className="organizer-profile-main">
          <div className="organizer-profile-header">
            <h1>ORGANIZER PROFILE</h1>
          </div>
          <div className="organizer-profile-content">
            <Card className="organizer-profile-card">
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Please log in to view your organizer profile"
              >
                <Button type="primary" onClick={() => navigate("/login")}>
                  Log In
                </Button>
              </Empty>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="organizer-profile-page">
      <Sidebar />
      <div className="organizer-profile-main">
        {/* Header */}
        <div className="organizer-profile-header">
          <div className="organizer-profile-header-content">
            <h1>ORGANIZER PROFILE</h1>
            {organizerProfile && (
              <Button
                type="primary"
                onClick={handleGoToDashboard}
                className="dashboard-btn"
              >
                Go to Dashboard
              </Button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="organizer-profile-content">
          {loading ? (
            <div className="organizer-profile-loading">
              <Spin size="large" tip="Loading organizer profile..." />
            </div>
          ) : error ? (
            <Card className="organizer-profile-card">
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={error}
              >
                <Button type="primary" onClick={() => window.location.reload()}>
                  Retry
                </Button>
              </Empty>
            </Card>
          ) : organizerProfile ? (
            <Card className="organizer-profile-card">
              {/* Organization Header */}
              <div className="org-header">
                <div className="org-icon">
                  <TeamOutlined />
                </div>
                <div className="org-title">
                  <h2>{organizerProfile.organizationName}</h2>
                  <Tag color="green" icon={<CheckCircleOutlined />}>
                    Active Organizer
                  </Tag>
                </div>
              </div>

              {/* Organization Details */}
              <div className="org-details">
                <div className="org-detail-row">
                  <div className="org-detail-icon">
                    <MailOutlined />
                  </div>
                  <div className="org-detail-content">
                    <span className="org-detail-label">Email</span>
                    <span className="org-detail-value">
                      {organizerProfile.email || "N/A"}
                    </span>
                  </div>
                </div>

                {organizerProfile.facebookPageUrl && (
                  <div className="org-detail-row">
                    <div className="org-detail-icon">
                      <FacebookOutlined />
                    </div>
                    <div className="org-detail-content">
                      <span className="org-detail-label">Facebook Page</span>
                      <a
                        href={organizerProfile.facebookPageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="org-detail-link"
                      >
                        {organizerProfile.facebookPageUrl}
                      </a>
                    </div>
                  </div>
                )}

                <div className="org-detail-row">
                  <div className="org-detail-icon">
                    <CalendarOutlined />
                  </div>
                  <div className="org-detail-content">
                    <span className="org-detail-label">Member Since</span>
                    <span className="org-detail-value">
                      {formatDate(organizerProfile.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="organizer-profile-card not-organizer">
              <div className="not-organizer-content">
                <div className="not-organizer-icon">
                  <TeamOutlined />
                </div>
                <h2>You are not an organizer yet</h2>
                <p>
                  Become an organizer to create and manage billiard tournaments.
                  You'll be able to:
                </p>
                <ul className="benefits-list">
                  <li>✓ Create and manage tournaments</li>
                  <li>✓ Import players from Excel</li>
                  <li>✓ Receive registration notifications</li>
                  <li>✓ Access organizer dashboard</li>
                </ul>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleBecomeOrganizer}
                  style={{ backgroundColor: "#E5B300", borderColor: "#E5B300" }}
                >
                  Become an Organizer
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizerProfile;
