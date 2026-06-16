import React, { useState, useEffect, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalDepartments: 0,
    averageSalary: 0,
    recentJoiners: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const { data } = await API.get('/dashboard/stats');
        setStats(data);
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
        setError(err.response?.data?.message || 'Could not fetch dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatSalary = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>Generating dashboard statistics...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="dashboard-title-section">
        <div>
          <h1>Welcome, {user?.name}!</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Here is a overview of the company stats today.
          </p>
        </div>
        {user?.role === 'admin' && (
          <Link to="/employees/add" className="btn btn-primary">
            + Add Employee
          </Link>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Stats Metric Grid */}
      <div className="dashboard-grid">
        <div className="glass-card stat-card">
          <div className="stat-info">
            <span className="stat-label">Total Employees</span>
            <span className="stat-value">{stats.totalEmployees}</span>
          </div>
          <div className="stat-icon">👥</div>
        </div>

        <div className="glass-card stat-card stat-card-blue">
          <div className="stat-info">
            <span className="stat-label">Departments</span>
            <span className="stat-value">{stats.totalDepartments}</span>
          </div>
          <div className="stat-icon">🏢</div>
        </div>

        <div className="glass-card stat-card stat-card-green">
          <div className="stat-info">
            <span className="stat-label">Avg. Salary</span>
            <span className="stat-value">{formatSalary(stats.averageSalary)}</span>
          </div>
          <div className="stat-icon">💵</div>
        </div>

        <div className="glass-card stat-card stat-card-gold">
          <div className="stat-info">
            <span className="stat-label">System Role</span>
            <span className="stat-value" style={{ fontSize: '1.6rem', textTransform: 'capitalize', marginTop: '0.6rem' }}>
              {user?.role}
            </span>
          </div>
          <div className="stat-icon">🔑</div>
        </div>
      </div>

      {/* Main Details Panel */}
      <div className="dashboard-details-grid">
        {/* Left Side: Recent Joiners */}
        <div className="glass-card section-card">
          <div className="section-card-header">
            <h3>Recent Joiners</h3>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Latest entries</span>
          </div>

          {stats.recentJoiners && stats.recentJoiners.length > 0 ? (
            <div className="recent-joiners-list">
              {stats.recentJoiners.map((employee) => {
                const imgURL = employee.profileImage 
                  ? `http://localhost:5000${employee.profileImage}`
                  : null;
                return (
                  <div key={employee._id} className="joiner-item">
                    <div className="joiner-info">
                      {imgURL ? (
                        <img 
                          src={imgURL} 
                          alt={employee.name} 
                          className="joiner-avatar" 
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none'; // Fallback to placeholder on error
                          }}
                        />
                      ) : (
                        <div className="joiner-placeholder">
                          {employee.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <div className="joiner-name">{employee.name}</div>
                        <div className="joiner-dept">{employee.department}</div>
                      </div>
                    </div>
                    
                    <div className="joiner-date">
                      <div>Joined</div>
                      <div style={{ fontWeight: 500, color: '#ffffff' }}>
                        {formatDate(employee.joiningDate)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📂</div>
              <p>No recent employees found</p>
            </div>
          )}
        </div>

        {/* Right Side: Quick Links */}
        <div className="glass-card section-card">
          <div className="section-card-header">
            <h3>Quick Links</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/employees" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
              🔍 View Employee Directory
            </Link>
            <Link to="/profile" className="btn btn-secondary" style={{ justifyContent: 'flex-start' }}>
              👤 View My Profile
            </Link>
            {user?.role === 'admin' && (
              <>
                <Link to="/employees/add" className="btn btn-primary" style={{ justifyContent: 'flex-start' }}>
                  ➕ Register New Employee
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
