import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, Button, message, Spin, Empty } from "antd";
import { ArrowLeftOutlined, PlusOutlined } from "@ant-design/icons";
import CountryFlag from "../../components/common/CountryFlag";
import { playerService, fargoService } from "../../services";
import Sidebar from "../../components/Sidebar";
import "./playerProfile.css";

const PlayerProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [playerProfile, setPlayerProfile] = useState(null);
  const [fargoData, setFargoData] = useState(null);
  const [loadingFargo, setLoadingFargo] = useState(false);

  useEffect(() => {
    loadPlayerProfile();
  }, []);

  const loadPlayerProfile = async () => {
    try {
      setLoading(true);
      const profiles = await playerService.getMyProfiles();
      
      if (profiles && profiles.length > 0) {
        const profile = profiles[0];
        setPlayerProfile(profile);
        
        // Load Fargo data if fargoId exists
        if (profile.fargoId) {
          loadFargoData(profile.fargoId);
        }
      } else {
        // No profiles returned but not 404
        setPlayerProfile(null);
      }
    } catch (error) {
      console.error("Failed to load player profile:", error);
      
      // If 404, user doesn't have player profile yet
      if (error.response?.status === 404 || error.status === 404) {
        console.log("No player profile found");
        setPlayerProfile(null);
      } else {
        message.error("Failed to load player profile");
        setPlayerProfile(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = async () => {
    try {
      setCreating(true);
      message.loading({ content: "Creating player profile...", key: "create", duration: 0 });
      
      console.log('📝 Calling POST /api/players...');
      
      // Call POST /api/players (no body needed - auto creates from user account)
      const newProfile = await playerService.createPlayerProfile();
      
      console.log('✅ Player profile created:', newProfile);
      message.success({ content: "Player profile created successfully!", key: "create", duration: 2 });
      setPlayerProfile(newProfile);
      
      // Load Fargo data if available
      if (newProfile.fargoId) {
        loadFargoData(newProfile.fargoId);
      }
    } catch (error) {
      console.error("❌ Failed to create player profile:", error);
      console.error("Error response:", error.response);
      console.error("Error data:", error.response?.data);
      message.destroy("create");
      
      if (error.response?.status === 409 || error.status === 409) {
        message.warning("You already have a player profile. Refreshing...");
        // Reload to get existing profile
        loadPlayerProfile();
      } else if (error.response?.status === 401 || error.status === 401) {
        message.error("Please login to create player profile");
      } else if (error.response?.status === 400 || error.status === 400) {
        const errorMsg = error.response?.data?.message || error.message || "User account not found";
        message.error(errorMsg);
      } else if (error.response?.status === 500 || error.status === 500) {
        const errorMsg = error.response?.data?.message || "Server error. Please contact support.";
        message.error(`Server Error: ${errorMsg}`);
        console.error("💥 Server returned 500. Check backend logs for details.");
      } else {
        const errorMsg = error.response?.data?.message || error.message || "Failed to create player profile";
        message.error(errorMsg);
      }
    } finally {
      setCreating(false);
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

  const handleBackClick = () => {
    navigate("/profile");
  };

  if (loading) {
    return (
      <div className="player-profile-page">
        <Sidebar />
        <div className="player-profile-main">
          <div className="player-profile-loading-container">
            <Spin size="large" />
            <p>Loading player profile...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show Create Profile UI if no profile exists
  if (!playerProfile) {
    return (
      <div className="player-profile-page">
        <Sidebar />
        <div className="player-profile-main">
          {/* Header Section */}
          <div className="player-profile-header">
            <div className="player-profile-header-content">
              <Button
                className="player-profile-back-btn"
                icon={<ArrowLeftOutlined />}
                onClick={handleBackClick}
              >
                Back to Profile
              </Button>
            </div>
          </div>

          {/* Empty State with Create Button */}
          <div className="player-profile-empty-container">
            <Card style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', padding: '40px 20px' }}>
              <Empty 
                description={null}
                image={Empty.PRESENTED_IMAGE_SIMPLE}
              />
              <h2 style={{ marginTop: 24, marginBottom: 12, fontSize: 20, fontWeight: 600 }}>
                No Player Profile Yet
              </h2>
              <p style={{ color: '#6B7280', marginBottom: 24, fontSize: 14 }}>
                Create your player profile to participate in tournaments and track your stats.
                Your profile will be automatically created from your account information.
              </p>
              <Button
                type="primary"
                size="large"
                icon={<PlusOutlined />}
                onClick={handleCreateProfile}
                loading={creating}
                style={{ height: 44, fontSize: 16, padding: '0 32px' }}
              >
                {creating ? "Creating Profile..." : "Create Player Profile"}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="player-profile-page">
      <Sidebar />
      
      <div className="player-profile-main">
        {/* Header Section */}
        <div className="player-profile-header">
          <div className="player-profile-header-content">
            <Button
              className="player-profile-back-btn"
              icon={<ArrowLeftOutlined />}
              onClick={handleBackClick}
            >
              Back to Profile
            </Button>
          </div>
        </div>

        {/* Main Content - HORIZONTAL LAYOUT */}
        <div className="player-profile-content">
          {/* Profile Card - Avatar + Info + Stats in ONE ROW */}
          <Card className="player-profile-info-card" style={{ padding: '40px' }}>
            <div style={{ 
              display: 'flex', 
              gap: 40, 
              alignItems: 'flex-start',
              flexWrap: 'wrap'
            }}>
              {/* LEFT: Avatar */}
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center',
                minWidth: 200
              }}>
                <div style={{
                  width: 150,
                  height: 150,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #E5B300 0%, #D4A500 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 64,
                  fontWeight: 700,
                  color: '#fff',
                  border: '5px solid #fff',
                  boxShadow: '0 4px 12px rgba(229, 179, 0, 0.3)',
                  marginBottom: 16
                }}>
                  {playerProfile.fullName?.charAt(0).toUpperCase() || 'P'}
                </div>
                
                {playerProfile.createdAt && (
                  <div style={{ 
                    textAlign: 'center',
                    color: 'rgba(73, 69, 79, 0.70)',
                    fontSize: 13
                  }}>
                    Member since<br/>
                    <strong style={{ color: '#413B89' }}>
                      {new Date(playerProfile.createdAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        year: 'numeric' 
                      })}
                    </strong>
                  </div>
                )}
              </div>

              {/* RIGHT: Name + Contact + Stats Grid */}
              <div style={{ flex: 1, minWidth: 600 }}>
                {/* Name Section */}
                <div style={{ marginBottom: 24 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    {playerProfile.country && (
                      <CountryFlag 
                        countryCode={playerProfile.country} 
                        size="large"
                        showTooltip={false}
                      />
                    )}
                    <h1 style={{ 
                      fontSize: 32, 
                      fontWeight: 700, 
                      margin: 0,
                      color: '#413B89'
                    }}>
                      {playerProfile.fullName || "Player"}
                    </h1>
                    {playerProfile.nickname && (
                      <span style={{
                        color: '#E5B300',
                        fontSize: 18,
                        fontStyle: 'italic'
                      }}>
                        "{playerProfile.nickname}"
                      </span>
                    )}
                  </div>
                  
                  {/* Contact Info */}
                  <div style={{ 
                    display: 'flex', 
                    gap: 24, 
                    flexWrap: 'wrap',
                    color: 'rgba(73, 69, 79, 0.80)',
                    fontSize: 14
                  }}>
                    {playerProfile.email && <span>📧 {playerProfile.email}</span>}
                    {playerProfile.phone && <span>📞 {playerProfile.phone}</span>}
                    {playerProfile.city && playerProfile.country && (
                      <span>📍 {playerProfile.city}, {playerProfile.country}</span>
                    )}
                  </div>
                </div>

                {/* Stats Grid - 4 columns horizontal */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                  gap: 16
                }}>
                  {/* Skill Level */}
                  {playerProfile.skillLevel && (
                    <div style={{
                      background: 'rgba(229, 179, 0, 0.1)',
                      border: '2px solid #E5B300',
                      borderRadius: 10,
                      padding: 16,
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: 11, color: 'rgba(73, 69, 79, 0.70)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 500 }}>
                        Skill Level
                      </div>
                      <div style={{ fontSize: 28, fontWeight: 700, color: '#E5B300' }}>
                        {playerProfile.skillLevel}
                      </div>
                    </div>
                  )}

                  {/* FargoRate */}
                  <div style={{
                    background: '#fff',
                    border: '2px solid #EBEBEE',
                    borderRadius: 10,
                    padding: 16,
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: 11, color: 'rgba(73, 69, 79, 0.70)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 500 }}>
                      FargoRate
                    </div>
                    {loadingFargo ? (
                      <Spin size="small" />
                    ) : (
                      <>
                        <div style={{ fontSize: 28, fontWeight: 700, color: '#413B89' }}>
                          {fargoData?.rating || "N/A"}
                        </div>
                        <div style={{ fontSize: 10, color: 'rgba(73, 69, 79, 0.60)' }}>
                          {fargoData?.robustness ? `Rob: ${fargoData.robustness}` : playerProfile.fargoId ? `ID: ${playerProfile.fargoId}` : 'No ID'}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Tournaments */}
                  <div style={{
                    background: '#fff',
                    border: '2px solid #EBEBEE',
                    borderRadius: 10,
                    padding: 16,
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: 11, color: 'rgba(73, 69, 79, 0.70)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 500 }}>
                      Tournaments
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: '#413B89' }}>0</div>
                    <div style={{ fontSize: 10, color: 'rgba(73, 69, 79, 0.60)' }}>Played</div>
                  </div>

                  {/* Win Rate */}
                  <div style={{
                    background: '#fff',
                    border: '2px solid #EBEBEE',
                    borderRadius: 10,
                    padding: 16,
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: 11, color: 'rgba(73, 69, 79, 0.70)', marginBottom: 8, textTransform: 'uppercase', fontWeight: 500 }}>
                      Win Rate
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: '#0EAD69' }}>0%</div>
                    <div style={{ fontSize: 10, color: 'rgba(73, 69, 79, 0.60)' }}>Overall</div>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Match History Section */}
          <Card className="player-profile-match-history-card">
            <h2 className="player-profile-section-title">Match History</h2>
            <Empty 
              description="No matches played yet"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </Card>

          {/* Tournaments Section */}
          <Card className="player-profile-tournaments-card">
            <h2 className="player-profile-section-title">Tournaments</h2>
            <Empty 
              description="No tournaments joined yet"
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PlayerProfile;
