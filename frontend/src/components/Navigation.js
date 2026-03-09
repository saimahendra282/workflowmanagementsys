import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import authService from '../services/authService';

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = authService.getUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="sidebar">
      <div className="sidebar-header">
        <h4><i className="fas fa-tasks"></i> Workflow Management</h4>
        {user && (
          <small className="text-muted">
            Welcome, {user.firstName} {user.lastName}
            <br />
            <span className="badge bg-secondary">{user.role}</span>
          </small>
        )}
      </div>
      
      <ul className="sidebar-menu">
        <li>
          <Link to="/dashboard" className={isActive('/dashboard')}>
            <i className="fas fa-tachometer-alt"></i>
            Dashboard
          </Link>
        </li>
        
        <li>
          <Link to="/tasks" className={isActive('/tasks')}>
            <i className="fas fa-tasks"></i>
            All Tasks
          </Link>
        </li>
        
        {authService.canManageTasks() && (
          <li>
            <Link to="/tasks/create" className={isActive('/tasks/create')}>
              <i className="fas fa-plus"></i>
              Create Task
            </Link>
          </li>
        )}
        
        <li className="mt-3">
          <hr className="sidebar-divider" />
        </li>
        
        <li>
          <button className="btn btn-link text-start w-100 text-light" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Navigation;