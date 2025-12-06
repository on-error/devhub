import React, { useState, useEffect } from 'react';
import { Github, LogOut, User, CheckCircle, XCircle, Loader } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { integrationsAPI, generalAPI } from '../services/api';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [githubStatus, setGithubStatus] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiMessage, setApiMessage] = useState('');

  useEffect(() => {
    checkGitHubStatus();
    testAPI();
  }, []);

  const testAPI = async () => {
    try {
      const response = await generalAPI.hello();
      setApiMessage(response.message);
    } catch (error) {
      setApiMessage('Failed to connect to API');
    }
  };

  const checkGitHubStatus = async () => {
    setLoading(true);
    try {
      const response = await integrationsAPI.getGitHubStatus();
      setGithubStatus(response.isValid);
    } catch (error) {
      setGithubStatus(false);
    } finally {
      setLoading(false);
    }
  };

  const connectGitHub = async () => {
    setLoading(true);
    try {
      const response = await integrationsAPI.connectGitHub();
      // Redirect to the GitHub OAuth URL manually to avoid CORS issues
      window.location.href = response.authUrl;
    } catch (error) {
      console.error('Failed to connect GitHub:', error);
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div>
            <h1 className="logo">DevHub</h1>
          </div>
          <div className="user-info">
            <div className="user-details">
              <User size={20} />
              <span>{user?.name}</span>
            </div>
            <button
              onClick={logout}
              className="logout-btn"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-content">
        <div className="dashboard-grid">
          {/* API Status Card */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">API Status</h2>
              <div className="status-indicator"></div>
            </div>
            <p className="card-description">
              Connection to DevHub backend API
            </p>
            <div className="code-block">
              {apiMessage}
            </div>
          </div>

          {/* GitHub Integration Card */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">GitHub Integration</h2>
              <Github size={24} style={{ color: '#9ca3af' }} />
            </div>
            <p className="card-description">
              Connect your GitHub account to access repositories and manage integrations
            </p>

            <div style={{ marginBottom: '1rem' }}>
              {/* Status Display */}
              <div className="github-status">
                {loading ? (
                  <Loader size={20} style={{ color: '#9ca3af' }} className="spinner" />
                ) : githubStatus ? (
                  <CheckCircle size={20} style={{ color: '#10b981' }} />
                ) : (
                  <XCircle size={20} style={{ color: '#ef4444' }} />
                )}
                <span className="status-text">
                  {loading ? 'Checking...' : githubStatus ? 'Connected' : 'Not connected'}
                </span>
              </div>

              {/* Action Button */}
              <button
                onClick={githubStatus ? checkGitHubStatus : connectGitHub}
                disabled={loading}
                className={`github-btn ${githubStatus ? 'github-btn-refresh' : 'github-btn-connect'}`}
              >
                {loading ? (
                  <Loader size={16} className="spinner" />
                ) : (
                  <>
                    <Github size={16} />
                    <span>{githubStatus ? 'Refresh Status' : 'Connect GitHub'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* User Info Card */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '1rem' }}>Account Information</h2>
            <div className="user-info-grid">
              <div className="info-row">
                <span className="info-label">Name:</span>
                <span className="info-value">{user?.name}</span>
              </div>
              <div className="info-row">
                <span className="info-label">Email:</span>
                <span className="info-value">{user?.email}</span>
              </div>
              <div className="info-row">
                <span className="info-label">User ID:</span>
                <span className="info-value info-value-mono">{user?.id}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '1rem' }}>Quick Actions</h2>
            <div className="quick-actions">
              <button
                onClick={testAPI}
                className="action-btn"
              >
                <div className="action-title">Test API Connection</div>
                <div className="action-description">Verify backend connectivity</div>
              </button>
              <button
                onClick={checkGitHubStatus}
                className="action-btn"
              >
                <div className="action-title">Check GitHub Status</div>
                <div className="action-description">Verify GitHub integration</div>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;