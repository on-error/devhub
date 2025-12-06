import axios from 'axios';

const API_BASE_URL = 'http://localhost:4002/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface TriggerDefinition {
  id: string;
  name: string;
  key: string;
  description: string;
  inputSchema: unknown;
  samplePayload: unknown;
  providerId: string;
}

export interface ActionDefinition {
  id: string;
  name: string;
  key: string;
  description: string;
  inputSchema: unknown;
  samplePayload: unknown;
  providerId: string;
}

export interface Workflow {
  id: string;
  name: string;
  triggerId: string;
  actionId: string;
  triggerConfig: any;
  actionConfig: any;
  userId: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  token: string;
  name: string;
  userId: string;
  message: string;
}

export interface SignupResponse {
  message: string;
  id: string;
}

export interface GitHubStatusResponse {
  message: string;
  isValid: boolean;
}

export interface GitHubConnectResponse {
  message: string;
  authUrl: string;
}

export interface Integration {
  id: string;
  name: string;
  description: string;
  providerName: string;
}

export const authAPI = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const response = await api.post('/user/login', { email, password });
    return response.data;
  },

  signup: async (
    name: string,
    email: string,
    password: string
  ): Promise<SignupResponse> => {
    const response = await api.post('/user/signup', { name, email, password });
    return response.data;
  },
};

export const integrationsAPI = {
  getAllIntegrations: async (): Promise<{ integrations: Integration[] }> => {
    const response = await api.get('/integrations');
    return response.data;
  },

  getTriggerDefinitions: async (
    providerId?: string
  ): Promise<{ triggerDefinitions: TriggerDefinition[] }> => {
    const response = await api.get('/integrations/triggerDefinitions', {
      params: providerId ? { provider: providerId } : {},
    });
    return response.data;
  },

  getActionDefinitions: async (
    providerId?: string
  ): Promise<{ actionDefinitions: ActionDefinition[] }> => {
    const response = await api.get('/integrations/actionDefinitions', {
      params: providerId ? { provider: providerId } : {},
    });
    return response.data;
  },

  createWorkflow: async (workflow: {
    name: string;
    triggerId: string;
    actionId: string;
    triggerConfig: any;
    actionConfig: any;
  }): Promise<{ message: string; workflow: Workflow }> => {
    const response = await api.post('/workflows', { workflow });
    return response.data;
  },

  getWorkflows: async (): Promise<{ workflows: Workflow[] }> => {
    const response = await api.get('/workflows');
    return response.data;
  },

  deleteWorkflow: async (workflowId: string): Promise<{ message: string }> => {
    const response = await api.delete(`/workflows/${workflowId}`);
    return response.data;
  },

  getGitHubRepos: async (): Promise<{ repos: any[] }> => {
    const response = await api.get('/integrations/githubRepos');
    return response.data;
  },

  // ClickUp helper endpoints
  getClickUpTeams: async (): Promise<{
    teams: Array<{ id: string; name: string; private?: boolean }>;
  }> => {
    const response = await api.get('/integrationApi/clickup/teams');
    return response.data;
  },

  getClickUpSpaces: async (
    teamId: string
  ): Promise<{
    spaces: Array<{
      id: string;
      name: string;
    }>;
  }> => {
    const response = await api.get(`/integrationApi/clickup/${teamId}/spaces`);
    return response.data;
  },

  getClickUpLists: async (
    spaceId: string
  ): Promise<{
    lists: Array<{ id: string; name: string }>;
  }> => {
    const response = await api.get(`/integrationApi/clickup/${spaceId}/lists`);
    return response.data;
  },

  connectIntegration: async (
    provider: string
  ): Promise<GitHubConnectResponse> => {
    const response = await api.get(`/integrations/${provider}/connect`);
    return response.data;
  },

  getIntegrationStatus: async (
    provider: string
  ): Promise<GitHubStatusResponse> => {
    const response = await api.get(`/integrations/${provider}/status`);
    return response.data;
  },

  disconnectIntegration: async (
    provider: string
  ): Promise<{ message: string }> => {
    const response = await api.delete(`/integrations/${provider}`);
    return response.data;
  },

  // Legacy methods for backward compatibility
  connectGitHub: async (): Promise<GitHubConnectResponse> => {
    return integrationsAPI.connectIntegration('github');
  },

  getGitHubStatus: async (): Promise<GitHubStatusResponse> => {
    return integrationsAPI.getIntegrationStatus('github');
  },
};

export const generalAPI = {
  hello: async (): Promise<{ message: string }> => {
    const response = await api.get('/');
    return response.data;
  },
};

export default api;
