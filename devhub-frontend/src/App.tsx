import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/LoginForm';
import SignupForm from './components/SignupForm';
import Navigation from './components/Navigation';
import IntegrationsDashboard from './components/IntegrationsDashboard';
import WorkflowDesigner from './components/WorkflowDesigner';

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [currentView, setCurrentView] = useState<'integrations' | 'workflows' | 'settings'>('integrations');

  if (isAuthenticated) {
    return (
      <div className="app-layout">
        <Navigation currentView={currentView} onViewChange={setCurrentView} />
        <main className="app-main">
          {currentView === 'integrations' && <IntegrationsDashboard />}
          {currentView === 'workflows' && <WorkflowDesigner />}
          {currentView === 'settings' && (
            <div className="settings-page">
              <h1>Settings</h1>
              <p>Settings page coming soon...</p>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-form">
        {isLoginMode ? (
          <LoginForm onToggleMode={() => setIsLoginMode(false)} />
        ) : (
          <SignupForm onToggleMode={() => setIsLoginMode(true)} />
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;