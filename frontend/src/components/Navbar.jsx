import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to="/">School Equipment Lending Portal</Link>
      </div>
      <ul className="navbar-nav">
        {user ? (
          <>
            <li>
              <Link to="/dashboard">Dashboard</Link>
            </li>
            <li>
              <Link to="/equipment">Equipment</Link>
            </li>
            {user.role === 'student' ? (
              <li>
                <Link to="/requests">My Requests</Link>
              </li>
            ) : (
              <li>
                <Link to="/requests">All Requests</Link>
              </li>
            )}
            {user.role === 'admin' && (
              <li>
                <Link to="/admin/equipment">Manage Equipment</Link>
              </li>
            )}
            <li>
              <span className="user-info">
                Welcome, {user.name} ({user.role.charAt(0).toUpperCase() + user.role.slice(1)})
              </span>
            </li>
            <li>
              <button onClick={handleLogout} className="btn-logout">
                Logout
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <Link to="/login">Login</Link>
            </li>
            <li>
              <Link to="/register">Register</Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
