import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/api';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout, updateUserData } = useAuth();

  const [isEditing, setIsEditing] = useState(false);

  // Profil alanları
  const [formData, setFormData] = useState({
    email: user?.email || '',
    fullName: user?.fullName || '',
    currentPassword: '',
    newPassword: '',
  });

  // Şifre değişimi aç/kapa + doğrulama
  const [showPwdSection, setShowPwdSection] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  // current password input’una erişmek için ref
  const currentPwdInputRef = useRef(null);
  // new password input’una erişmek için ref
  const newPwdInputRef = useRef(null);
  // alan temizleme yardımcıları
  const clearCurrentPassword = (focus = true) => {
    setFormData((prev) => ({ ...prev, currentPassword: '' }));
    if (focus) setTimeout(() => currentPwdInputRef.current?.focus(), 0);
  };

  const clearNewPasswords = (focus = true) => {
    setFormData((prev) => ({ ...prev, newPassword: '' }));
    setConfirmPassword('');
    if (focus) setTimeout(() => newPwdInputRef.current?.focus(), 0);
  };

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const resetPasswordPart = () => {
    setShowPwdSection(false);
    setConfirmPassword('');
    setFormData((prev) => ({
      ...prev,
      currentPassword: '',
      newPassword: '',
    }));
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const updateData = {
        email: formData.email,
        fullName: formData.fullName,
      };

      // Şifre bölümü açıksa validasyon + payload'a ekleme
      if (showPwdSection) {
        if (!formData.currentPassword) {
          setError('Current password is required.');
          setLoading(false);
          return;
        }
        if (!formData.newPassword) {
          setError('New password is required.');
          setLoading(false);
          return;
        }
        if (formData.newPassword.length < 6) {
          setError('New password must be at least 6 characters.');
          setLoading(false);
          return;
        }
        if (formData.newPassword !== confirmPassword) {
          setError('New passwords do not match.');
          clearNewPasswords(true); 
          setLoading(false);
          return;
        }

        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      const response = await userService.updateUser(user.id, updateData);
      updateUserData(response.data);

      setMessage('Profile updated successfully!');
      setIsEditing(false);
      resetPasswordPart();
    } catch (err) {
      const msg =
      err?.response?.data?.message ||
      err?.response?.data?.error ||
      'Failed to update profile';

      setError(msg);

      // 🔹 Eğer hata current password ile ilgiliyse
      if (
        /current\s*password/i.test(msg) &&
        /(invalid|wrong|mismatch|incorrect)/i.test(msg)
      ) {
        setFormData((prev) => ({
          ...prev,
          currentPassword: '',
        }));
        setTimeout(() => currentPwdInputRef.current?.focus(), 0);
      }
      // 🔹 Eğer hata new password uyuşmamasıyla ilgiliyse:
      if (
        /(new\s*password|passwords)/i.test(msg) &&
        /(mismatch|match|dont|do\s*not)/i.test(msg)
      ) {
        setFormData((prev) => ({
          ...prev,
          newPassword: '',
        }));
        setConfirmPassword('');
        setTimeout(() => newPwdInputRef.current?.focus(), 0);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setLoading(true);
    try {
      await userService.deleteUser(user.id);
      alert('Account deleted successfully');
      logout();
      navigate('/login');
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete account');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>User Dashboard</h1>
        <button onClick={handleLogout} className="logout-button">
          Logout
        </button>
      </div>

      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}

      <div className="dashboard-content">
        <div className="profile-card">
          <div className="profile-header">
            <h2>Profile Information</h2>
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} className="edit-button">
                Edit Profile
              </button>
            )}
          </div>

          {!isEditing ? (
            <div className="profile-info">
              <div className="info-row">
                <span className="info-label">Username:</span>
                <span className="info-value">{user?.username}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Email:</span>
                <span className="info-value">{user?.email}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Full Name:</span>
                <span className="info-value">{user?.fullName}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Role:</span>
                <span className="info-value">{user?.role}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Account Status:</span>
                <span className="info-value">{user?.active ? 'Active' : 'Inactive'}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Member Since:</span>
                <span className="info-value">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="profile-form">
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Şifre bölümü aç/kapa butonu */}
              <button
                type="button"
                className="edit-button"
                onClick={() => {
                if (showPwdSection) {
                  // kapatırken tüm şifre alanlarını temizle
                  clearCurrentPassword(false);
                  clearNewPasswords(false);
                  setShowPwdSection(false);
                } else {
                  setShowPwdSection(true);
                }
               }}
               style={{ marginBottom: 12 }}
              >
                {showPwdSection ? 'Cancel change password' : 'Change password'}
              </button>

              {/* Şifre alanları sadece açılınca görünsün */}
              {showPwdSection && (
                <>
                  <div className="form-group">
                    <label>Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      ref={currentPwdInputRef} 
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      minLength={6}
                      ref={newPwdInputRef}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      minLength={6}
                      required
                    />
                  </div>
                </>
              )}

              <div className="form-actions">
                <button type="submit" className="save-button" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setFormData({
                      email: user?.email || '',
                      fullName: user?.fullName || '',
                      currentPassword: '',
                      newPassword: '',
                    });
                    setError('');
                    resetPasswordPart();
                  }}
                  className="cancel-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        <div className="danger-zone">
          <h3>Danger Zone</h3>
          <p>Once you delete your account, there is no going back. Please be certain.</p>
          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="delete-button"
            >
              Delete Account
            </button>
          ) : (
            <div className="delete-confirm">
              <p>Are you absolutely sure? This action cannot be undone.</p>
              <button onClick={handleDelete} className="confirm-delete-button" disabled={loading}>
                {loading ? 'Deleting...' : 'Yes, Delete My Account'}
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="cancel-button"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
