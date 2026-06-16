import React, { useContext } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={isAuthenticated ? "/dashboard" : "/login"} className="navbar-brand">
          <span>💼 EMS Pro</span>
        </Link>

        {isAuthenticated ? (
          <>
            <ul className="navbar-links">
              <li>
                <NavLink 
                  to="/dashboard" 
                  className={({ isActive }) => isActive ? 'navbar-link active' : 'navbar-link'}
                >
                  Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink 
                  to="/employees" 
                  className={({ isActive }) => isActive ? 'navbar-link active' : 'navbar-link'}
                >
                  Employees
                </NavLink>
              </li>
              {user?.role === 'admin' && (
                <li>
                  <NavLink 
                    to="/employees/add" 
                    className={({ isActive }) => isActive ? 'navbar-link active' : 'navbar-link'}
                  >
                    Add Employee
                  </NavLink>
                </li>
              )}
              <li>
                <NavLink 
                  to="/profile" 
                  className={({ isActive }) => isActive ? 'navbar-link active' : 'navbar-link'}
                >
                  My Profile
                </NavLink>
              </li>
            </ul>

            <div className="navbar-user-info">
              <div className="navbar-user-details">
                <span className="navbar-username">{user?.name}</span>
                <span className={`badge badge-${user?.role}`}>{user?.role}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}>
                Logout
              </button>
            </div>
          </>
        ) : (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '0.45rem 1rem', fontSize: '0.9rem' }}>
              Sign In
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ padding: '0.45rem 1rem', fontSize: '0.9rem' }}>
              Register
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
