import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          Books & Coffee
        </Link>
        <div className="navbar-menu">
          {isAuthenticated ? (
            <>
              <Link to="/books" className="navbar-link">Books</Link>
              <Link to="/my-library" className="navbar-link">My Library</Link>
              <span className="navbar-user">Hello, {user?.username}</span>
              <button onClick={logout} className="navbar-btn">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="navbar-link">Login</Link>
              <Link to="/signup" className="navbar-link">Sign Up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
