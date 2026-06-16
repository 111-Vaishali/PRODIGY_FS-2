import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null); // Detail modal control

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const fetchEmployees = async (searchTerm = '') => {
    try {
      setLoading(true);
      const url = searchTerm ? `/employees?search=${encodeURIComponent(searchTerm)}` : '/employees';
      const { data } = await API.get(url);
      setEmployees(data);
      setError('');
    } catch (err) {
      console.error('Error fetching employees:', err);
      setError(err.response?.data?.message || 'Failed to fetch employee list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEmployees(searchQuery);
  };

  const handleSearchClear = () => {
    setSearchQuery('');
    fetchEmployees('');
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete employee record for ${name}?`)) {
      try {
        await API.delete(`/employees/${id}`);
        // Refresh list
        setEmployees(employees.filter((emp) => emp._id !== id));
        if (selectedEmployee?._id === id) {
          setSelectedEmployee(null);
        }
      } catch (err) {
        console.error('Error deleting employee:', err);
        alert(err.response?.data?.message || 'Error occurred while deleting employee');
      }
    }
  };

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

  return (
    <div className="animate-fade-in">
      <div className="employee-list-header">
        <div>
          <h1>Employee Directory</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Search and manage company staff records.
          </p>
        </div>
        
        {user?.role === 'admin' && (
          <Link to="/employees/add" className="btn btn-primary">
            + Add Employee
          </Link>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {/* Search Bar Block */}
      <form onSubmit={handleSearchSubmit} className="search-bar-container" style={{ marginBottom: '1.5rem' }}>
        <div className="search-input-wrapper">
          <input
            type="text"
            placeholder="Search by Name, Dept, or Email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn-primary">Search</button>
        {searchQuery && (
          <button type="button" onClick={handleSearchClear} className="btn btn-secondary">Clear</button>
        )}
      </form>

      {/* Data Table */}
      {loading ? (
        <div className="loader-container">
          <div className="spinner"></div>
          <p>Retrieving directory listings...</p>
        </div>
      ) : employees.length > 0 ? (
        <div className="glass-card table-container">
          <table className="employee-table">
            <thead>
              <tr>
                <th>Profile</th>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Salary</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => {
                const imgURL = emp.profileImage
                  ? `http://localhost:5000${emp.profileImage}`
                  : null;
                return (
                  <tr key={emp._id}>
                    <td>
                      {imgURL ? (
                        <img 
                          src={imgURL} 
                          alt={emp.name} 
                          className="employee-profile-img" 
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.style.display = 'none'; // Fallback
                          }}
                        />
                      ) : (
                        <div className="employee-avatar-placeholder">
                          {emp.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>{emp.employeeId}</td>
                    <td style={{ fontWeight: 500, color: '#ffffff' }}>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>
                      <span className="badge badge-employee" style={{ textTransform: 'capitalize' }}>
                        {emp.department}
                      </span>
                    </td>
                    <td>{formatSalary(emp.salary)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div className="actions-cell" style={{ justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => setSelectedEmployee(emp)}
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        >
                          View
                        </button>
                        {user?.role === 'admin' && (
                          <>
                            <button
                              onClick={() => navigate(`/employees/edit/${emp._id}`)}
                              className="btn btn-secondary"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderColor: 'rgba(99, 102, 241, 0.4)' }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(emp._id, emp.name)}
                              className="btn btn-danger"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="glass-card empty-state">
          <div className="empty-state-icon">🔍</div>
          <h3>No records found</h3>
          <p>Try refining your search terms or register a new employee.</p>
        </div>
      )}

      {/* --- Detail Overlay Modal (Modal Dialog) --- */}
      {selectedEmployee && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'rgba(0,0,0,0.8)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(8px)',
            padding: '1rem'
          }}
          onClick={() => setSelectedEmployee(null)}
        >
          <div 
            className="glass-card" 
            style={{
              width: '100%',
              maxWidth: '600px',
              padding: '2.5rem',
              position: 'relative',
              backgroundColor: '#0f172a',
              backgroundImage: 'radial-gradient(circle at top, rgba(99,102,241,0.15) 0%, #0f172a 100%)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              boxShadow: 'var(--shadow-lg)'
            }}
            onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inner elements
          >
            <button 
              onClick={() => setSelectedEmployee(null)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '1.5rem',
                cursor: 'pointer'
              }}
            >
              &times;
            </button>

            <div className="profile-card-header" style={{ marginBottom: '1.5rem' }}>
              {selectedEmployee.profileImage ? (
                <img 
                  src={`http://localhost:5000${selectedEmployee.profileImage}`} 
                  alt={selectedEmployee.name} 
                  className="profile-large-img"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.style.display = 'none';
                  }}
                />
              ) : (
                <div className="profile-large-placeholder">
                  {selectedEmployee.name.charAt(0).toUpperCase()}
                </div>
              )}
              <h2 className="profile-name">{selectedEmployee.name}</h2>
              <span className="badge badge-employee" style={{ textTransform: 'capitalize' }}>
                {selectedEmployee.department}
              </span>
            </div>

            <div className="profile-meta-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="profile-meta-item">
                <span className="profile-meta-label">Employee ID</span>
                <span className="profile-meta-value" style={{ color: 'var(--accent-cyan)' }}>
                  {selectedEmployee.employeeId}
                </span>
              </div>
              <div className="profile-meta-item">
                <span className="profile-meta-label">Salary (Annual)</span>
                <span className="profile-meta-value">
                  {formatSalary(selectedEmployee.salary)}
                </span>
              </div>
              <div className="profile-meta-item">
                <span className="profile-meta-label">Email Address</span>
                <span className="profile-meta-value" style={{ fontSize: '0.95rem' }}>
                  {selectedEmployee.email}
                </span>
              </div>
              <div className="profile-meta-item">
                <span className="profile-meta-label">Phone Number</span>
                <span className="profile-meta-value">
                  {selectedEmployee.phone}
                </span>
              </div>
              <div className="profile-meta-item" style={{ gridColumn: 'span 2' }}>
                <span className="profile-meta-label">Joining Date</span>
                <span className="profile-meta-value">
                  {formatDate(selectedEmployee.joiningDate)}
                </span>
              </div>
            </div>

            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              {user?.role === 'admin' && (
                <button
                  onClick={() => {
                    setSelectedEmployee(null);
                    navigate(`/employees/edit/${selectedEmployee._id}`);
                  }}
                  className="btn btn-primary"
                >
                  Edit Profile
                </button>
              )}
              <button onClick={() => setSelectedEmployee(null)} className="btn btn-secondary">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeList;
