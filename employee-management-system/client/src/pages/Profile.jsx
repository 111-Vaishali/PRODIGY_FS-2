import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Profile = () => {
  const { user, loading } = useContext(AuthContext);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>Loading profile details...</p>
      </div>
    );
  }

  return (
    <div className="profile-container animate-fade-in">
      <div className="glass-card section-card" style={{ padding: '3rem' }}>
        <div className="profile-card-header">
          {/* Avatar Placeholder using user name initials */}
          <div className="profile-large-placeholder">
            {user?.name ? user.name.charAt(0).toUpperCase() : '👤'}
          </div>
          
          <h2 className="profile-name">{user?.name}</h2>
          <span className={`badge badge-${user?.role}`} style={{ fontSize: '0.85rem', padding: '0.35rem 1rem' }}>
            {user?.role} Portal Access
          </span>
        </div>

        <div className="profile-meta-grid">
          <div className="profile-meta-item">
            <span className="profile-meta-label">Full Name</span>
            <span className="profile-meta-value">{user?.name}</span>
          </div>

          <div className="profile-meta-item">
            <span className="profile-meta-label">Email Address</span>
            <span className="profile-meta-value">{user?.email}</span>
          </div>

          <div className="profile-meta-item">
            <span className="profile-meta-label">Portal Authority</span>
            <span className="profile-meta-value" style={{ textTransform: 'capitalize' }}>
              {user?.role} Permissions
            </span>
          </div>

          <div className="profile-meta-item">
            <span className="profile-meta-label">Account Created At</span>
            <span className="profile-meta-value" style={{ fontSize: '0.95rem' }}>
              {formatDate(user?.createdAt)}
            </span>
          </div>
        </div>

        <div style={{ marginTop: '2.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          🔒 Your account permissions are locked. Contact IT Support to request changes to your security role.
        </div>
      </div>
    </div>
  );
};

export default Profile;
