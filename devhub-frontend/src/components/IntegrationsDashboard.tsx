import React, { useState, useEffect } from 'react';
import { 
  Github, 
  Slack, 
  FileText, 
  Trello, 
  Video, 
  CheckCircle,
  XCircle,
  Loader,
  Settings,
  Zap,
  Plus,
  Trash2,
  ExternalLink,
  AlertTriangle,
  Calendar,
  Folder,
  BarChart3,
  Cloud
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { integrationsAPI } from '../services/api';

interface Integration {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  connected: boolean;
  status: 'connected' | 'disconnected' | 'checking';
}

const IntegrationsDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  // Icon mapping for different providers
  const getProviderIcon = (providerName: string) => {
    const iconProps = { size: 24 };
    switch (providerName.toLowerCase()) {
      case 'github':
        return <Github {...iconProps} />;
      case 'slack':
        return <Slack {...iconProps} />;
      case 'notion':
        return <FileText {...iconProps} />;
      case 'linear':
        return <AlertTriangle {...iconProps} />;
      case 'trello':
        return <Trello {...iconProps} />;
      case 'asana':
        return <Calendar {...iconProps} />;
      case 'clickup':
        return <BarChart3 {...iconProps} />;
      case 'jira':
        return <AlertTriangle {...iconProps} />;
      case 'google':
        return <Cloud {...iconProps} />;
      case 'zoom':
        return <Video {...iconProps} />;
      case 'dropbox':
        return <Folder {...iconProps} />;
      default:
        return <Settings {...iconProps} />;
    }
  };

  // Color mapping for different providers
  const getProviderColor = (providerName: string) => {
    switch (providerName.toLowerCase()) {
      case 'github':
        return '#24292e';
      case 'slack':
        return '#4A154B';
      case 'notion':
        return '#000000';
      case 'linear':
        return '#5E6AD2';
      case 'trello':
        return '#0079BF';
      case 'asana':
        return '#F06A6A';
      case 'clickup':
        return '#7B68EE';
      case 'jira':
        return '#0052CC';
      case 'google':
        return '#4285F4';
      case 'zoom':
        return '#2D8CFF';
      case 'dropbox':
        return '#0061FF';
      default:
        return '#6b7280';
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      setInitialLoading(true);
      const response = await integrationsAPI.getAllIntegrations();
      const backendIntegrations = response.integrations.map((integration: any) => ({
        id: integration.providerName,
        name: integration.name,
        icon: getProviderIcon(integration.providerName),
        color: getProviderColor(integration.providerName),
        description: integration.description,
        connected: false,
        status: 'disconnected' as const
      }));
      
      setIntegrations(backendIntegrations);
      setInitialLoading(false);
      
      // Now check the status of each integration
      checkAllIntegrations(backendIntegrations);
    } catch (error) {
      console.error('Failed to fetch integrations:', error);
      setInitialLoading(false);
    }
  };

  const checkAllIntegrations = async (integrationsToCheck?: Integration[]) => {
    const integrationsToUpdate = integrationsToCheck || integrations;
    setLoading(true);
    const updatedIntegrations = [...integrationsToUpdate];
    
    for (let i = 0; i < updatedIntegrations.length; i++) {
      updatedIntegrations[i].status = 'checking';
      setIntegrations([...updatedIntegrations]);
      
      try {
        const response = await integrationsAPI.getIntegrationStatus(updatedIntegrations[i].id);
        updatedIntegrations[i].connected = response.isValid;
        updatedIntegrations[i].status = response.isValid ? 'connected' as const : 'disconnected' as const;
      } catch (error) {
        updatedIntegrations[i].connected = false;
        updatedIntegrations[i].status = 'disconnected' as const;
      }
      
      setIntegrations([...updatedIntegrations]);
    }
    
    setLoading(false);
  };

  const connectIntegration = async (integrationId: string) => {
    try {
      const response = await integrationsAPI.connectIntegration(integrationId);
      window.location.href = response.authUrl;
    } catch (error) {
      console.error('Failed to connect integration:', error);
    }
  };

  const disconnectIntegration = async (integrationId: string) => {
    try {
      await integrationsAPI.disconnectIntegration(integrationId);
      const updatedIntegrations = integrations.map(integration => 
        integration.id === integrationId 
          ? { ...integration, connected: false, status: 'disconnected' as const }
          : integration
      );
      setIntegrations(updatedIntegrations);
    } catch (error) {
      console.error('Failed to disconnect integration:', error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle size={20} style={{ color: '#10b981' }} />;
      case 'checking':
        return <Loader size={20} style={{ color: '#6b7280' }} className="spinner" />;
      default:
        return <XCircle size={20} style={{ color: '#ef4444' }} />;
    }
  };

  const connectedCount = integrations.filter(i => i.connected).length;

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <div>
            <h1 className="logo">DevHub</h1>
            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
              Integration Hub
            </p>
          </div>
          <div className="user-info">
            <div className="user-details">
              <span>{user?.name}</span>
            </div>
            <button
              onClick={logout}
              className="logout-btn"
            >
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-content">
        {/* Stats Overview */}
        <div className="stats-overview">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dbeafe' }}>
              <Zap size={24} style={{ color: '#3b82f6' }} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{connectedCount}</div>
              <div className="stat-label">Connected Integrations</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#f0fdf4' }}>
              <Settings size={24} style={{ color: '#10b981' }} />
            </div>
            <div className="stat-content">
              <div className="stat-number">{integrations.length}</div>
              <div className="stat-label">Available Integrations</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7' }}>
              <Plus size={24} style={{ color: '#f59e0b' }} />
            </div>
            <div className="stat-content">
              <div className="stat-number">0</div>
              <div className="stat-label">Active Workflows</div>
            </div>
          </div>
        </div>

        {/* Integrations Grid */}
        <div className="integrations-section">
          <div className="section-header">
            <h2 className="section-title">Available Integrations</h2>
            <button 
              onClick={() => checkAllIntegrations()}
              disabled={loading}
              className="refresh-btn"
            >
              {loading ? <Loader size={16} className="spinner" /> : 'Refresh All'}
            </button>
          </div>

          <div className="integrations-grid">
            {initialLoading ? (
              <div className="loading-state">
                <Loader size={32} className="spinner" />
                <p>Loading integrations...</p>
              </div>
            ) : (
              integrations.map((integration) => (
              <div key={integration.id} className="integration-card">
                <div className="integration-header">
                  <div className="integration-icon" style={{ color: integration.color }}>
                    {integration.icon}
                  </div>
                  <div className="integration-status">
                    {getStatusIcon(integration.status)}
                  </div>
                </div>

                <div className="integration-content">
                  <h3 className="integration-name">{integration.name}</h3>
                  <p className="integration-description">{integration.description}</p>
                </div>

                <div className="integration-actions">
                  {integration.connected ? (
                    <div className="action-buttons">
                      <button
                        onClick={() => disconnectIntegration(integration.id)}
                        className="btn btn-danger"
                      >
                        <Trash2 size={16} />
                        Disconnect
                      </button>
                      <button
                        onClick={() => connectIntegration(integration.id)}
                        className="btn btn-secondary"
                      >
                        <ExternalLink size={16} />
                        Reconnect
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => connectIntegration(integration.id)}
                      className="btn btn-primary"
                    >
                      <Plus size={16} />
                      Connect
                    </button>
                  )}
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default IntegrationsDashboard;
