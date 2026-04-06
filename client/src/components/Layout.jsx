import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Bell, ArrowLeft } from 'lucide-react';
import '../styles/Layout.css';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="header-left">
          <button onClick={handleBack} className="icon-btn back-btn" aria-label="Go back">
            <ArrowLeft size={20} />
          </button>
          <h1>ACMS</h1>
          <span className="role-badge">{user?.role?.toUpperCase()}</span>
        </div>
        <div className="header-right">
          <span className="user-name">{user?.name}</span>
          <Link to="/notifications" className="icon-btn">
            <Bell size={20} />
          </Link>
          <button onClick={handleLogout} className="icon-btn">
            <LogOut size={20} />
          </button>
        </div>
      </header>
      <main className="main-content">{children}</main>
    </div>
  );
};

export default Layout;
