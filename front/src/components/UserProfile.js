import React, { useState, useEffect } from 'react';
import { apiCall } from '../utils/api';
import '../styles/UserProfile.css';

const UserProfile = ({ userId, onClose, isOwn = false }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    department: '',
    position: '',
    timezone: 'UTC',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserProfile();
  }, [userId]);

  const loadUserProfile = async () => {
    try {
      const response = await apiCall('GET', `/users/${userId}/`);
      setUser(response);
      if (response.profile) {
        setProfile(response.profile);
        setFormData({
          department: response.profile.department || '',
          position: response.profile.position || '',
          timezone: response.profile.timezone || 'UTC',
        });
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to load user profile:', error);
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      // API endpoint for updating profile - assuming it exists
      await apiCall('PATCH', `/users/${userId}/`, formData);
      setProfile({ ...profile, ...formData });
      setEditing(false);
      setLoading(false);
    } catch (error) {
      console.error('Failed to save profile:', error);
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
          <div className="loading">User not found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="profile-modal" onClick={(e) => e.stopPropagation()}>
        <div className="profile-header">
          <h2>Profile</h2>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="profile-content">
          <div className="profile-avatar">
            {profile?.avatar ? (
              <img src={profile.avatar} alt={user.username} />
            ) : (
              <div className="avatar-placeholder">{user.username[0].toUpperCase()}</div>
            )}
          </div>

          <div className="profile-info">
            <div className="info-item">
              <label>Username</label>
              <p>{user.username}</p>
            </div>

            <div className="info-item">
              <label>Email</label>
              <p>{user.email}</p>
            </div>

            <div className="info-item">
              <label>Phone</label>
              <p>{user.phone || 'Not provided'}</p>
            </div>

            <div className="info-item">
              <label>Last Online</label>
              <p>
                {user.last_online
                  ? new Date(user.last_online).toLocaleString()
                  : 'Never'}
              </p>
            </div>

            {!editing ? (
              <>
                <div className="info-item">
                  <label>Department</label>
                  <p>{profile?.department || 'Not provided'}</p>
                </div>

                <div className="info-item">
                  <label>Position</label>
                  <p>{profile?.position || 'Not provided'}</p>
                </div>

                <div className="info-item">
                  <label>Timezone</label>
                  <p>{profile?.timezone || 'UTC'}</p>
                </div>

                {isOwn && (
                  <button
                    className="btn-edit"
                    onClick={() => setEditing(true)}
                  >
                    Edit Profile
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label>Position</label>
                  <input
                    type="text"
                    name="position"
                    value={formData.position}
                    onChange={handleInputChange}
                    className="input-field"
                  />
                </div>

                <div className="form-group">
                  <label>Timezone</label>
                  <select
                    name="timezone"
                    value={formData.timezone}
                    onChange={handleInputChange}
                    className="input-field"
                  >
                    <option value="UTC">UTC</option>
                    <option value="EST">EST</option>
                    <option value="CST">CST</option>
                    <option value="MST">MST</option>
                    <option value="PST">PST</option>
                  </select>
                </div>

                <div className="button-group">
                  <button
                    className="btn-save"
                    onClick={handleSaveProfile}
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    className="btn-cancel"
                    onClick={() => {
                      setEditing(false);
                      setFormData({
                        department: profile?.department || '',
                        position: profile?.position || '',
                        timezone: profile?.timezone || 'UTC',
                      });
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
