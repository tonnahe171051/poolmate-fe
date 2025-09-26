import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { profileService } from '../services';

const ProfileContext = createContext();

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};

export const ProfileProvider = ({ children }) => {
  const [profileData, setProfileData] = useState(null);
  const [userInfo, setUserInfo] = useState(null); // For username and other user info
  const [loading, setLoading] = useState(false);
  const { isAuthenticated, user } = useAuth();

  // Helper function to decode JWT and extract username
  const getUsernameFromToken = () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const decoded = JSON.parse(jsonPayload);
        // JWT có thể chứa username trong field name hoặc unique_name
        return decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || decoded.name || decoded.unique_name || null;
      }
    } catch (error) {
      console.error('Failed to decode token:', error);
    }
    return null;
  };

  const loadProfile = useCallback(async () => {
    if (isAuthenticated && user) {
      try {
        setLoading(true);
        const data = await profileService.getProfile();
        setProfileData(data);
        
        // Also get username from JWT token
        const username = getUsernameFromToken();
        setUserInfo({ username });
      } catch (error) {
        console.error('Failed to load profile in context:', error);
      } finally {
        setLoading(false);
      }
    }
  }, [isAuthenticated, user]);

  const updateProfile = (newData) => {
    setProfileData(newData);
  };

  const clearProfile = () => {
    setProfileData(null);
    setUserInfo(null);
  };

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // Clear profile when user logs out
  useEffect(() => {
    if (!isAuthenticated) {
      clearProfile();
    }
  }, [isAuthenticated]);

  const value = {
    profileData,
    userInfo,
    loading,
    loadProfile,
    updateProfile,
    clearProfile
  };

  return (
    <ProfileContext.Provider value={value}>
      {children}
    </ProfileContext.Provider>
  );
};

export default ProfileContext;