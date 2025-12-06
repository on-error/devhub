import React, { useState } from 'react';
import { 
  Home, 
  Zap, 
  Settings, 
  LogOut, 
  User,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface NavigationProps {
  currentView: 'integrations' | 'workflows' | 'settings';
  onViewChange: (view: 'integrations' | 'workflows' | 'settings') => void;
}

const Navigation: React.FC<NavigationProps> = ({ currentView, onViewChange }) => {
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    {
      id: 'integrations',
      label: 'Integrations',
      icon: <Home size={20} />,
      description: 'Manage your connected services'
    },
    {
      id: 'workflows',
      label: 'Workflows',
      icon: <Zap size={20} />,
      description: 'Design automated workflows'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: <Settings size={20} />,
      description: 'Account and preferences'
    }
  ];

  return (
    <nav className="navigation">
      <div className="nav-header">
        <div className="nav-brand">
          <h2>DevHub</h2>
          <p>Integration Platform</p>
        </div>
        <button 
          className="mobile-menu-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <div className={`nav-content ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="nav-items">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onViewChange(item.id as any);
                setIsMobileMenuOpen(false);
              }}
              className={`nav-item ${currentView === item.id ? 'active' : ''}`}
            >
              <div className="nav-item-icon">
                {item.icon}
              </div>
              <div className="nav-item-content">
                <span className="nav-item-label">{item.label}</span>
                <span className="nav-item-description">{item.description}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="nav-footer">
          <div className="user-info">
            <div className="user-avatar">
              <User size={20} />
            </div>
            <div className="user-details">
              <span className="user-name">{user?.name}</span>
              <span className="user-email">{user?.email}</span>
            </div>
          </div>
          <button onClick={logout} className="logout-btn">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
