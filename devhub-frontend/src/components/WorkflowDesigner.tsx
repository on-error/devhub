import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Pause,
  Save,
  Settings,
  ArrowRight,
  Zap,
  CheckCircle,
  FileText,
  Calendar,
  Github,
  Slack,
  Trello,
  AlertTriangle,
  BarChart3,
  Cloud,
  Folder,
  Video,
  Loader,
  X,
  Edit,
} from 'lucide-react';
import { integrationsAPI } from '../services/api';

interface WorkflowStep {
  id: string;
  type: 'trigger' | 'action';
  service: string;
  title: string;
  description: string;
  config: any;
  category: string;
  definitionId?: string;
  inputSchema?: any;
}

interface ServiceOption {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  connected: boolean;
  providerKey: string;
}

interface WorkflowBuilder {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  steps: WorkflowStep[];
  triggerConfig?: any;
  actionConfig?: any;
  uniqueId?: string;
}

const WorkflowDesigner: React.FC = () => {
  const [workflows, setWorkflows] = useState<WorkflowBuilder[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] =
    useState<WorkflowBuilder | null>(null);
  const [currentStep, setCurrentStep] = useState<
    'select-trigger' | 'select-action' | 'configure'
  >('select-trigger');
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [availableSteps, setAvailableSteps] = useState<WorkflowStep[]>([]);
  const [connectedServices, setConnectedServices] = useState<ServiceOption[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configStep, setConfigStep] = useState<WorkflowStep | null>(null);
  const [configValues, setConfigValues] = useState<any>({});
  const [saving, setSaving] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [showWorkflowDetailsModal, setShowWorkflowDetailsModal] =
    useState(false);
  const [githubRepos, setGithubRepos] = useState<any[]>([]);
  const [clickupTeams, setClickupTeams] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [clickupSpaces, setClickupSpaces] = useState<
    Array<{
      id: string;
      name: string;
    }>
  >([]);
  const [clickupLists, setClickupLists] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());
  useEffect(() => {
    fetchConnectedServices();
    fetchWorkflows();
  }, []);

  useEffect(() => {
    if (!selectedService) {
      setAvailableSteps([]);
      return;
    }
    const svc = connectedServices.find((s) => s.id === selectedService);
    const providerId = svc ? svc.id : undefined;
    if (!providerId) {
      setAvailableSteps([]);
      return;
    }
    (async () => {
      try {
        const [trigs, acts] = await Promise.all([
          integrationsAPI.getTriggerDefinitions(providerId),
          integrationsAPI.getActionDefinitions(providerId),
        ]);
        const triggerSteps: WorkflowStep[] = trigs.triggerDefinitions.map(
          (d) => ({
            id: `trigger-${d.id}`,
            type: 'trigger',
            service: svc?.providerKey || '',
            title: d.name,
            description: d.description,
            config: { definitionKey: d.key, inputSchema: d.inputSchema },
            category: 'Triggers',
            definitionId: d.id,
            inputSchema: d.inputSchema,
          })
        );
        const actionSteps: WorkflowStep[] = acts.actionDefinitions.map((d) => ({
          id: `action-${d.id}`,
          type: 'action',
          service: svc?.providerKey || '',
          title: d.name,
          description: d.description,
          config: { definitionKey: d.key, inputSchema: d.inputSchema },
          category: 'Actions',
          definitionId: d.id,
          inputSchema: d.inputSchema,
        }));
        setAvailableSteps([...triggerSteps, ...actionSteps]);
      } catch (e) {
        setAvailableSteps([]);
      }
    })();
  }, [selectedService, connectedServices]);

  const fetchConnectedServices = async () => {
    try {
      setLoading(true);
      const response = await integrationsAPI.getAllIntegrations();
      const allIntegrations = response.integrations;

      const connectedServicesList: ServiceOption[] = [];

      for (const integration of allIntegrations) {
        try {
          const statusResponse = await integrationsAPI.getIntegrationStatus(
            integration.providerName
          );
          if (statusResponse.isValid) {
            connectedServicesList.push({
              id: integration.id,
              name: integration.name,
              providerKey: integration.providerName,
              icon: getServiceIcon(integration.providerName),
              color: getServiceColor(integration.providerName),
              description: integration.description,
              connected: true,
            });
          }
        } catch (error) {
          console.log(`${integration.providerName} not connected`);
        }
      }

      setConnectedServices(connectedServicesList);
    } catch (error) {
      console.error('Failed to fetch connected services:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkflows = async () => {
    try {
      const response = await integrationsAPI.getWorkflows();
      const backendWorkflows = response.workflows.map((workflow: any) => ({
        id: workflow.id,
        name: workflow.name,
        description: workflow.description || 'No description',
        enabled: workflow.enabled || false,
        steps: [], // We'll need to reconstruct steps from trigger/action data
        uniqueId: workflow.id, // Use the backend ID as unique ID
        triggerConfig: workflow.triggerConfig,
        actionConfig: workflow.actionConfig,
      }));
      setWorkflows(backendWorkflows);
    } catch (error) {
      console.error('Failed to fetch workflows:', error);
    }
  };

  const fetchGitHubRepos = async () => {
    try {
      const response = await integrationsAPI.getGitHubRepos();
      setGithubRepos(response.repos);
    } catch (error) {
      console.error('Failed to fetch GitHub repositories:', error);
    }
  };

  const getServiceIcon = (serviceName: string) => {
    const iconProps = { size: 20 };
    switch (serviceName.toLowerCase()) {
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

  const getServiceColor = (serviceName: string) => {
    switch (serviceName.toLowerCase()) {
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

  const getStepIcon = (service: string, type: string) => {
    const iconProps = { size: 20 };

    if (type === 'trigger') {
      return <Zap {...iconProps} style={{ color: '#f59e0b' }} />;
    }

    switch (service) {
      case 'github':
        return <Github {...iconProps} style={{ color: '#24292e' }} />;
      case 'slack':
        return <Slack {...iconProps} style={{ color: '#4A154B' }} />;
      case 'notion':
        return <FileText {...iconProps} style={{ color: '#000000' }} />;
      case 'linear':
        return <AlertTriangle {...iconProps} style={{ color: '#5E6AD2' }} />;
      case 'trello':
        return <Trello {...iconProps} style={{ color: '#0079BF' }} />;
      case 'asana':
        return <Calendar {...iconProps} style={{ color: '#F06A6A' }} />;
      case 'clickup':
        return <BarChart3 {...iconProps} style={{ color: '#7B68EE' }} />;
      case 'jira':
        return <AlertTriangle {...iconProps} style={{ color: '#0052CC' }} />;
      case 'google':
        return <Cloud {...iconProps} style={{ color: '#4285F4' }} />;
      case 'zoom':
        return <Video {...iconProps} style={{ color: '#2D8CFF' }} />;
      case 'dropbox':
        return <Folder {...iconProps} style={{ color: '#0061FF' }} />;
      default:
        return <Settings {...iconProps} />;
    }
  };

  const createNewWorkflow = () => {
    const newWorkflow: WorkflowBuilder = {
      id: `workflow-${Date.now()}`,
      name: '',
      description: '',
      enabled: false,
      steps: [],
      uniqueId: '',
    };
    setWorkflows([...workflows, newWorkflow]);
    setSelectedWorkflow(newWorkflow);
    setCurrentStep('select-trigger');
    setShowWorkflowDetailsModal(true);
  };

  const addStepToWorkflow = (step: WorkflowStep) => {
    if (!selectedWorkflow) return;

    const hasTrigger = selectedWorkflow.steps.some((s) => s.type === 'trigger');
    const hasAction = selectedWorkflow.steps.some((s) => s.type === 'action');

    if (
      (step.type === 'trigger' && hasTrigger) ||
      (step.type === 'action' && hasAction)
    ) {
      return;
    }

    const newStep = {
      ...step,
      id: `${step.id}-${Date.now()}`,
    };

    const updatedWorkflow = {
      ...selectedWorkflow,
      steps: [...selectedWorkflow.steps, newStep],
    };

    setSelectedWorkflow(updatedWorkflow);
    setWorkflows(
      workflows.map((w) => (w.id === selectedWorkflow.id ? updatedWorkflow : w))
    );

    if (step.type === 'trigger') {
      setCurrentStep('select-action');
    }

    setSelectedStepId(newStep.id);
  };

  const removeStepFromWorkflow = (stepId: string) => {
    if (!selectedWorkflow) return;

    const removed = selectedWorkflow.steps.find((s) => s.id === stepId);

    const updatedWorkflow = {
      ...selectedWorkflow,
      steps: selectedWorkflow.steps.filter((s) => s.id !== stepId),
    };

    setSelectedWorkflow(updatedWorkflow);
    setWorkflows(
      workflows.map((w) => (w.id === selectedWorkflow.id ? updatedWorkflow : w))
    );

    if (removed?.type === 'trigger') {
      setCurrentStep('select-trigger');
      setSelectedService(null);
    } else if (removed?.type === 'action') {
      setCurrentStep('select-action');
      setSelectedService(null);
    }
    if (selectedStepId === stepId) {
      setSelectedStepId(null);
    }
  };

  const saveConfig = () => {
    if (!selectedWorkflow || !configStep) return;

    const updatedSteps = selectedWorkflow.steps.map((s) => {
      if (s.id !== configStep.id) return s;
      return { ...s, config: { ...s.config, values: configValues } };
    });

    const updatedWorkflow = { ...selectedWorkflow, steps: updatedSteps };
    setSelectedWorkflow(updatedWorkflow);
    setWorkflows(
      workflows.map((w) => (w.id === updatedWorkflow.id ? updatedWorkflow : w))
    );
    setShowConfigModal(false);
    setConfigStep(null);
    setConfigValues({});
  };

  const openConfigModal = (step: WorkflowStep) => {
    setConfigStep(step);
    const initialValues = step.config?.values || {};
    // Normalize ClickUp field names - ensure both variants are set
    if (step.service === 'clickup') {
      if (initialValues.teamId && !initialValues.team) {
        initialValues.team = initialValues.teamId;
      }
      if (initialValues.team && !initialValues.teamId) {
        initialValues.teamId = initialValues.team;
      }
      if (initialValues.spaceId && !initialValues.space) {
        initialValues.space = initialValues.spaceId;
      }
      if (initialValues.space && !initialValues.spaceId) {
        initialValues.spaceId = initialValues.space;
      }
      if (initialValues.listId && !initialValues.list) {
        initialValues.list = initialValues.listId;
      }
      if (initialValues.list && !initialValues.listId) {
        initialValues.listId = initialValues.list;
      }
    }
    setConfigValues(initialValues);

    // Fetch GitHub repositories if this is a GitHub service
    if (step.service === 'github') {
      fetchGitHubRepos();
    }

    // Fetch ClickUp teams if this is a ClickUp service
    if (step.service === 'clickup') {
      (async () => {
        try {
          const { teams } = await integrationsAPI.getClickUpTeams();
          setClickupTeams(teams);
          // If team already selected, hydrate spaces
          const configValues = step.config?.values || {};
          const selectedTeamId = (configValues.team || configValues.teamId) as
            | string
            | undefined;
          if (selectedTeamId) {
            const { spaces } = await integrationsAPI.getClickUpSpaces(
              selectedTeamId
            );
            setClickupSpaces(spaces);
            // If space already selected, hydrate lists
            const selectedSpaceId = (configValues.space ||
              configValues.spaceId) as string | undefined;
            if (selectedSpaceId) {
              try {
                const { lists } = await integrationsAPI.getClickUpLists(
                  selectedSpaceId
                );
                setClickupLists(lists);
              } catch (e) {
                setClickupLists([]);
              }
            } else {
              setClickupLists([]);
            }
          } else {
            setClickupSpaces([]);
            setClickupLists([]);
          }
        } catch (e) {
          setClickupTeams([]);
          setClickupSpaces([]);
          setClickupLists([]);
        }
      })();
    }

    setShowConfigModal(true);
  };

  const toggleStepExpansion = (stepId: string) => {
    const newExpanded = new Set(expandedSteps);
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId);
    } else {
      newExpanded.add(stepId);
    }
    setExpandedSteps(newExpanded);
  };

  const deleteWorkflowById = async (workflowId: string) => {
    const ok = window.confirm(
      'Delete this workflow? This action cannot be undone.'
    );
    if (!ok) return;
    try {
      await integrationsAPI.deleteWorkflow(workflowId);
      if (selectedWorkflow?.id === workflowId) {
        setSelectedWorkflow(null);
      }
      await fetchWorkflows();
    } catch (err) {
      console.error('Failed to delete workflow:', err);
      alert('Failed to delete workflow. Please try again.');
    }
  };

  const validateWorkflow = (): string[] => {
    if (!selectedWorkflow) return [];

    const errors: string[] = [];

    // Check basic workflow details
    if (!selectedWorkflow.name.trim()) {
      errors.push('Workflow name is required');
    }

    if (!selectedWorkflow.uniqueId?.trim()) {
      errors.push('Workflow unique ID is required');
    }

    // Check if unique ID is already used
    const existingWorkflow = workflows.find(
      (w) =>
        w.id !== selectedWorkflow.id && w.uniqueId === selectedWorkflow.uniqueId
    );
    if (existingWorkflow) {
      errors.push('Workflow unique ID must be unique');
    }

    const trigger = selectedWorkflow.steps.find((s) => s.type === 'trigger');
    const action = selectedWorkflow.steps.find((s) => s.type === 'action');

    if (!trigger) {
      errors.push('Please add a trigger to the workflow');
    }

    if (!action) {
      errors.push('Please add an action to the workflow');
    }

    // Check if trigger has required configuration
    if (trigger && trigger.inputSchema) {
      const triggerSchema = trigger.inputSchema as any;
      if (typeof triggerSchema === 'object' && triggerSchema !== null) {
        const requiredFields = Object.keys(triggerSchema);
        const missingTriggerFields = requiredFields.filter((field) => {
          const value = trigger.config?.values?.[field];
          return (
            !value || value === '' || value === null || value === undefined
          );
        });

        if (missingTriggerFields.length > 0) {
          errors.push(
            `Trigger configuration missing: ${missingTriggerFields.join(', ')}`
          );
        }
      }
    }

    // Check if action has required configuration
    if (action && action.inputSchema) {
      const actionSchema = action.inputSchema as any;
      if (typeof actionSchema === 'object' && actionSchema !== null) {
        const requiredFields = Object.keys(actionSchema);
        const missingActionFields = requiredFields.filter((field) => {
          const value = action.config?.values?.[field];
          return (
            !value || value === '' || value === null || value === undefined
          );
        });

        if (missingActionFields.length > 0) {
          errors.push(
            `Action configuration missing: ${missingActionFields.join(', ')}`
          );
        }
      }
    }

    return errors;
  };

  const saveWorkflow = async () => {
    if (!selectedWorkflow) return;

    const errors = validateWorkflow();
    if (errors.length > 0) {
      setValidationErrors(errors);
      setShowValidationModal(true);
      return;
    }

    const trigger = selectedWorkflow.steps.find((s) => s.type === 'trigger');
    const action = selectedWorkflow.steps.find((s) => s.type === 'action');

    if (!trigger || !action) {
      return;
    }

    console.log('Selected workflow', selectedWorkflow, trigger, action);
    const payload = {
      name: selectedWorkflow.name,
      triggerId: trigger.definitionId!,
      actionId: action.definitionId!,
      triggerConfig: trigger.config?.values || {},
      actionConfig: action.config?.values || {},
    };
    console.log('Payload', payload);
    setSaving(true);
    try {
      await integrationsAPI.createWorkflow(payload);
      alert('Workflow saved successfully!');
      setCurrentStep('select-trigger');
      setSelectedService(null);
      setSelectedStepId(null);
      // Refresh workflows list
      await fetchWorkflows();
    } catch (error) {
      console.error('Failed to save workflow:', error);
      alert('Failed to save workflow. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const saveWorkflowDetails = () => {
    if (!selectedWorkflow) return;

    if (!selectedWorkflow.name.trim() || !selectedWorkflow.uniqueId?.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    // Check if unique ID is already used
    const existingWorkflow = workflows.find(
      (w) =>
        w.id !== selectedWorkflow.id && w.uniqueId === selectedWorkflow.uniqueId
    );
    if (existingWorkflow) {
      alert('Workflow unique ID must be unique');
      return;
    }

    setShowWorkflowDetailsModal(false);
  };

  const getConnectedServices = () => {
    return connectedServices;
  };

  const getStepsByCategory = (steps: WorkflowStep[]) => {
    const categories: Record<string, WorkflowStep[]> = {};
    steps.forEach((step) => {
      if (!categories[step.category]) {
        categories[step.category] = [];
      }
      categories[step.category].push(step);
    });
    return categories;
  };

  const renderConfigField = (key: string) => {
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    const current = configValues[key] ?? '';

    // Special handling for GitHub repo field
    if (key === 'repo' && configStep?.service === 'github') {
      const selectedRepo = githubRepos.find(
        (repo) => repo.full_name === current
      );

      return (
        <div key={key} className="form-field">
          <label className="form-label">{label} *</label>
          <div className="repo-dropdown">
            <select
              value={current}
              onChange={(e) => {
                const selectedRepo = githubRepos.find(
                  (repo) => repo.full_name === e.target.value
                );
                setConfigValues({
                  ...configValues,
                  [key]: e.target.value,
                  repoId: selectedRepo?.id,
                  repoName: selectedRepo?.name,
                  repoOwner: selectedRepo?.owner,
                });
              }}
              className="form-select"
              required
            >
              <option value="">Select a repository</option>
              {githubRepos.map((repo) => (
                <option key={repo.id} value={repo.full_name}>
                  {repo.name} ({repo.owner}/{repo.name}){' '}
                  {repo.private ? '🔒' : '🌐'}
                </option>
              ))}
            </select>

            {selectedRepo && (
              <div className="repo-info">
                <div className="repo-info-item">
                  <span className="repo-info-label">Repository ID:</span>
                  <span className="repo-info-value">{selectedRepo.id}</span>
                </div>
                <div className="repo-info-item">
                  <span className="repo-info-label">Full Name:</span>
                  <span className="repo-info-value">
                    {selectedRepo.full_name}
                  </span>
                </div>
                <div className="repo-info-item">
                  <span className="repo-info-label">Owner:</span>
                  <span className="repo-info-value">{selectedRepo.owner}</span>
                </div>
                <div className="repo-info-item">
                  <span className="repo-info-label">Visibility:</span>
                  <span className="repo-info-value">
                    {selectedRepo.private ? 'Private' : 'Public'}
                  </span>
                </div>
                {selectedRepo.description && (
                  <div className="repo-info-item">
                    <span className="repo-info-label">Description:</span>
                    <span className="repo-info-value">
                      {selectedRepo.description}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
          <small className="form-help">
            Required field for {label.toLowerCase()}
          </small>
        </div>
      );
    }

    // Special handling for ClickUp cascading selects
    if (configStep?.service === 'clickup') {
      // Team selection - handles both 'team' and 'teamId' fields
      if (key === 'team' || key === 'teamId') {
        const teamValue =
          current || configValues.teamId || configValues.team || '';
        const selectedTeam = clickupTeams.find((t) => t.id === teamValue);
        return (
          <div key={key} className="form-field">
            <label className="form-label">Team *</label>
            <div className="repo-dropdown">
              <select
                className="form-select"
                value={teamValue}
                onChange={async (e) => {
                  const teamId = e.target.value;
                  const team = clickupTeams.find((t) => t.id === teamId);
                  setConfigValues({
                    ...configValues,
                    team: teamId,
                    teamId: teamId, // Always set teamId for consistency
                    teamName: team?.name,
                    space: '',
                    spaceId: '',
                    spaceName: '',
                    list: '',
                    listId: '',
                    listName: '',
                  });
                  if (teamId) {
                    try {
                      const { spaces } = await integrationsAPI.getClickUpSpaces(
                        teamId
                      );
                      setClickupSpaces(spaces);
                      setClickupLists([]); // Clear lists when team changes
                    } catch (e) {
                      setClickupSpaces([]);
                      setClickupLists([]);
                    }
                  } else {
                    setClickupSpaces([]);
                    setClickupLists([]);
                  }
                }}
                required
              >
                <option value="">Select a team</option>
                {clickupTeams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              {selectedTeam && (
                <div className="repo-info">
                  <div className="repo-info-item">
                    <span className="repo-info-label">Team ID:</span>
                    <span className="repo-info-value">{selectedTeam.id}</span>
                  </div>
                  <div className="repo-info-item">
                    <span className="repo-info-label">Team Name:</span>
                    <span className="repo-info-value">{selectedTeam.name}</span>
                  </div>
                </div>
              )}
            </div>
            <small className="form-help">
              Required field for {label.toLowerCase()}
            </small>
          </div>
        );
      }

      // Space selection (requires team) - handles both 'space' and 'spaceId' fields
      if (key === 'space' || key === 'spaceId') {
        const selectedTeamId = (configValues.team || configValues.teamId) as
          | string
          | undefined;
        const disabled = !selectedTeamId;
        const spaceValue =
          current || configValues.spaceId || configValues.space || '';
        const selectedSpace = clickupSpaces.find((s) => s.id === spaceValue);
        return (
          <div key={key} className="form-field">
            <label className="form-label">Space *</label>
            <div className="repo-dropdown">
              <select
                className="form-select"
                value={spaceValue}
                onChange={async (e) => {
                  const spaceId = e.target.value;
                  const space = clickupSpaces.find((s) => s.id === spaceId);
                  setConfigValues({
                    ...configValues,
                    space: spaceId,
                    spaceId: spaceId, // Always set spaceId for consistency
                    spaceName: space?.name,
                    list: '',
                    listId: '',
                    listName: '',
                  });
                  if (spaceId) {
                    try {
                      const { lists } = await integrationsAPI.getClickUpLists(
                        spaceId
                      );
                      setClickupLists(lists);
                    } catch (e) {
                      setClickupLists([]);
                    }
                  } else {
                    setClickupLists([]);
                  }
                }}
                required
                disabled={disabled}
              >
                <option value="">
                  {disabled ? 'Select a team first' : 'Select a space'}
                </option>
                {clickupSpaces.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              {selectedSpace && (
                <div className="repo-info">
                  <div className="repo-info-item">
                    <span className="repo-info-label">Space ID:</span>
                    <span className="repo-info-value">{selectedSpace.id}</span>
                  </div>
                  <div className="repo-info-item">
                    <span className="repo-info-label">Space Name:</span>
                    <span className="repo-info-value">
                      {selectedSpace.name}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <small className="form-help">
              Required field for {label.toLowerCase()}
            </small>
          </div>
        );
      }

      // List selection (requires space) - handles both 'list' and 'listId' fields
      if (key === 'list' || key === 'listId') {
        const selectedSpaceId = (configValues.space || configValues.spaceId) as
          | string
          | undefined;
        const disabled = !selectedSpaceId;
        const lists = disabled ? [] : clickupLists;
        const listValue =
          current || configValues.listId || configValues.list || '';
        const selectedList = lists.find((l) => l.id === listValue);
        return (
          <div key={key} className="form-field">
            <label className="form-label">{label} *</label>
            <div className="repo-dropdown">
              <select
                className="form-select"
                value={listValue}
                onChange={(e) => {
                  const listId = e.target.value;
                  const list = lists.find((l) => l.id === listId);
                  setConfigValues({
                    ...configValues,
                    [key]: listId,
                    listId: listId, // Always set listId for consistency
                    listName: list?.name,
                  });
                }}
                required
                disabled={disabled}
              >
                <option value="">
                  {disabled ? 'Select a space first' : 'Select a list'}
                </option>
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
              {selectedList && (
                <div className="repo-info">
                  <div className="repo-info-item">
                    <span className="repo-info-label">List ID:</span>
                    <span className="repo-info-value">{selectedList.id}</span>
                  </div>
                  <div className="repo-info-item">
                    <span className="repo-info-label">List Name:</span>
                    <span className="repo-info-value">{selectedList.name}</span>
                  </div>
                </div>
              )}
            </div>
            <small className="form-help">
              Required field for {label.toLowerCase()}
            </small>
          </div>
        );
      }
    }

    return (
      <div key={key} className="form-field">
        <label className="form-label">{label} *</label>
        <input
          className="form-input"
          type="text"
          value={current}
          onChange={(e) =>
            setConfigValues({ ...configValues, [key]: e.target.value })
          }
          placeholder={`Enter ${label.toLowerCase()}`}
          required
        />
        <small className="form-help">
          Required field for {label.toLowerCase()}
        </small>
      </div>
    );
  };

  const hasTrigger = selectedWorkflow?.steps.some((s) => s.type === 'trigger');
  const hasAction = selectedWorkflow?.steps.some((s) => s.type === 'action');
  const isWorkflowComplete = hasTrigger && hasAction;

  const currentTrigger = selectedWorkflow?.steps.find(
    (s) => s.type === 'trigger'
  );
  const currentAction = selectedWorkflow?.steps.find(
    (s) => s.type === 'action'
  );

  return (
    <div className="workflow-designer">
      <div className="workflow-header">
        <div className="workflow-title">
          <h1>Workflow Designer</h1>
          <p>Create automated workflows between your integrations</p>
        </div>
        <div className="workflow-actions">
          <button onClick={createNewWorkflow} className="btn btn-primary">
            <Plus size={16} />
            New Workflow
          </button>
        </div>
      </div>

      <div className="workflow-content">
        <div className="workflows-sidebar">
          <div className="workflows-header">
            <h3>Your Workflows</h3>
            <button
              onClick={fetchWorkflows}
              className="refresh-workflows-btn"
              title="Refresh workflows"
            >
              <Loader size={16} />
            </button>
          </div>
          <div className="workflows-list">
            {workflows.map((workflow) => (
              <div
                key={workflow.id}
                className={`workflow-item ${
                  selectedWorkflow?.id === workflow.id ? 'active' : ''
                }`}
                onClick={() => setSelectedWorkflow(workflow)}
              >
                <div className="workflow-item-header">
                  <h4>{workflow.name || 'Untitled Workflow'}</h4>
                  <div className="workflow-status">
                    {workflow.enabled ? (
                      <CheckCircle size={16} style={{ color: '#10b981' }} />
                    ) : (
                      <Pause size={16} style={{ color: '#6b7280' }} />
                    )}
                    <button
                      className="delete-workflow-btn"
                      title="Delete workflow"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteWorkflowById(workflow.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="workflow-description">
                  {workflow.description || 'No description'}
                </p>
                <div className="workflow-stats">
                  <span>{workflow.steps.length} steps</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className={`toggle-btn ${
                      workflow.enabled ? 'enabled' : 'disabled'
                    }`}
                  >
                    {workflow.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="workflow-main">
          {selectedWorkflow ? (
            <div className="workflow-editor">
              <div className="workflow-editor-header">
                <div className="workflow-info">
                  <div className="workflow-name-section">
                    <input
                      type="text"
                      value={selectedWorkflow.name}
                      onChange={(e) =>
                        setSelectedWorkflow({
                          ...selectedWorkflow,
                          name: e.target.value,
                        })
                      }
                      className="workflow-name-input"
                      placeholder="Enter workflow name..."
                    />
                    <input
                      type="text"
                      value={selectedWorkflow.uniqueId || ''}
                      onChange={(e) =>
                        setSelectedWorkflow({
                          ...selectedWorkflow,
                          uniqueId: e.target.value,
                        })
                      }
                      className="workflow-id-input"
                      placeholder="Enter unique ID..."
                    />
                  </div>
                  <input
                    type="text"
                    value={selectedWorkflow.description}
                    onChange={(e) =>
                      setSelectedWorkflow({
                        ...selectedWorkflow,
                        description: e.target.value,
                      })
                    }
                    className="workflow-description-input"
                    placeholder="Describe your workflow..."
                  />
                </div>
                <div className="workflow-editor-actions">
                  <button
                    onClick={() => setShowWorkflowDetailsModal(true)}
                    className="btn btn-secondary"
                  >
                    <Edit size={16} />
                    Edit Details
                  </button>
                  <button
                    onClick={saveWorkflow}
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? (
                      <Loader size={16} className="spinner" />
                    ) : (
                      <Save size={16} />
                    )}
                    {saving ? 'Saving...' : 'Save Workflow'}
                  </button>
                </div>
              </div>

              <div className="workflow-steps">
                <h4>Workflow Steps</h4>
                <div className="steps-container">
                  {currentTrigger && (
                    <div key={currentTrigger.id} className="workflow-step">
                      <div className="step-number">1</div>
                      <div className="step-content">
                        <div className="step-header">
                          <div className="step-icon">
                            {getStepIcon(
                              currentTrigger.service,
                              currentTrigger.type
                            )}
                          </div>
                          <div className="step-info">
                            <h5>{currentTrigger.title}</h5>
                            <p>{currentTrigger.description}</p>
                            <span className="step-category">
                              {currentTrigger.category}
                            </span>
                          </div>
                          <div className="step-actions">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openConfigModal(currentTrigger);
                              }}
                              className="config-btn"
                              title="Configure"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeStepFromWorkflow(currentTrigger.id);
                              }}
                              className="remove-step-btn"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        {currentTrigger.config?.values &&
                          Object.keys(currentTrigger.config.values).length >
                            0 && (
                            <div className="step-config-accordion">
                              <button
                                className="config-toggle-btn"
                                onClick={() =>
                                  toggleStepExpansion(currentTrigger.id)
                                }
                              >
                                <span>Configuration Details</span>
                                <span
                                  className={`accordion-icon ${
                                    expandedSteps.has(currentTrigger.id)
                                      ? 'expanded'
                                      : ''
                                  }`}
                                >
                                  ▼
                                </span>
                              </button>
                              {expandedSteps.has(currentTrigger.id) && (
                                <div className="step-config-display">
                                  <div className="config-values">
                                    {Object.entries(
                                      currentTrigger.config.values
                                    ).map(([key, value]) => (
                                      <div key={key} className="config-value">
                                        <span className="config-key">
                                          {key}:
                                        </span>
                                        <span className="config-val">
                                          {key === 'repo' &&
                                          currentTrigger.service ===
                                            'github' ? (
                                            <div className="repo-display">
                                              <div className="repo-name">
                                                {
                                                  currentTrigger.config.values
                                                    .repoName
                                                }
                                              </div>
                                              <div className="repo-details">
                                                <span className="repo-owner">
                                                  {
                                                    currentTrigger.config.values
                                                      .repoOwner
                                                  }
                                                </span>
                                                <span className="repo-id">
                                                  ID:{' '}
                                                  {
                                                    currentTrigger.config.values
                                                      .repoId
                                                  }
                                                </span>
                                              </div>
                                            </div>
                                          ) : currentTrigger.service ===
                                              'clickup' &&
                                            (key === 'team' ||
                                              key === 'teamId' ||
                                              key === 'space' ||
                                              key === 'spaceId' ||
                                              key === 'list' ||
                                              key === 'listId') ? (
                                            <div className="repo-display">
                                              <div className="repo-name">
                                                {(key === 'team' ||
                                                  key === 'teamId') &&
                                                  currentTrigger.config.values
                                                    .teamName}
                                                {(key === 'space' ||
                                                  key === 'spaceId') &&
                                                  currentTrigger.config.values
                                                    .spaceName}
                                                {(key === 'list' ||
                                                  key === 'listId') &&
                                                  currentTrigger.config.values
                                                    .listName}
                                              </div>
                                              <div className="repo-details">
                                                <span className="repo-id">
                                                  ID: {String(value)}
                                                </span>
                                              </div>
                                            </div>
                                          ) : (
                                            String(value)
                                          )}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                  )}

                  {currentTrigger && currentAction && (
                    <div className="step-connector">
                      <ArrowRight size={16} />
                    </div>
                  )}

                  {currentAction && (
                    <div key={currentAction.id} className="workflow-step">
                      <div className="step-number">
                        {currentTrigger ? 2 : 1}
                      </div>
                      <div className="step-content">
                        <div className="step-header">
                          <div className="step-icon">
                            {getStepIcon(
                              currentAction.service,
                              currentAction.type
                            )}
                          </div>
                          <div className="step-info">
                            <h5>{currentAction.title}</h5>
                            <p>{currentAction.description}</p>
                            <span className="step-category">
                              {currentAction.category}
                            </span>
                          </div>
                          <div className="step-actions">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openConfigModal(currentAction);
                              }}
                              className="config-btn"
                              title="Configure"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeStepFromWorkflow(currentAction.id);
                              }}
                              className="remove-step-btn"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                        {currentAction.config?.values &&
                          Object.keys(currentAction.config.values).length >
                            0 && (
                            <div className="step-config-accordion">
                              <button
                                className="config-toggle-btn"
                                onClick={() =>
                                  toggleStepExpansion(currentAction.id)
                                }
                              >
                                <span>Configuration Details</span>
                                <span
                                  className={`accordion-icon ${
                                    expandedSteps.has(currentAction.id)
                                      ? 'expanded'
                                      : ''
                                  }`}
                                >
                                  ▼
                                </span>
                              </button>
                              {expandedSteps.has(currentAction.id) && (
                                <div className="step-config-display">
                                  <div className="config-values">
                                    {Object.entries(
                                      currentAction.config.values
                                    ).map(([key, value]) => (
                                      <div key={key} className="config-value">
                                        <span className="config-key">
                                          {key}:
                                        </span>
                                        <span className="config-val">
                                          {key === 'repo' &&
                                          currentAction.service === 'github' ? (
                                            <div className="repo-display">
                                              <div className="repo-name">
                                                {
                                                  currentAction.config.values
                                                    .repoName
                                                }
                                              </div>
                                              <div className="repo-details">
                                                <span className="repo-owner">
                                                  {
                                                    currentAction.config.values
                                                      .repoOwner
                                                  }
                                                </span>
                                                <span className="repo-id">
                                                  ID:{' '}
                                                  {
                                                    currentAction.config.values
                                                      .repoId
                                                  }
                                                </span>
                                              </div>
                                            </div>
                                          ) : currentAction.service ===
                                              'clickup' &&
                                            (key === 'team' ||
                                              key === 'teamId' ||
                                              key === 'space' ||
                                              key === 'spaceId' ||
                                              key === 'list' ||
                                              key === 'listId') ? (
                                            <div className="repo-display">
                                              <div className="repo-name">
                                                {(key === 'team' ||
                                                  key === 'teamId') &&
                                                  currentAction.config.values
                                                    .teamName}
                                                {(key === 'space' ||
                                                  key === 'spaceId') &&
                                                  currentAction.config.values
                                                    .spaceName}
                                                {(key === 'list' ||
                                                  key === 'listId') &&
                                                  currentAction.config.values
                                                    .listName}
                                              </div>
                                              <div className="repo-details">
                                                <span className="repo-id">
                                                  ID: {String(value)}
                                                </span>
                                              </div>
                                            </div>
                                          ) : (
                                            String(value)
                                          )}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {!isWorkflowComplete && (
                <div className="service-selection">
                  <h4>
                    {currentStep === 'select-trigger'
                      ? 'Choose a Service for Trigger'
                      : 'Choose a Service for Action'}
                  </h4>
                  {loading ? (
                    <div className="loading-state">
                      <Loader size={32} className="spinner" />
                      <p>Loading connected services...</p>
                    </div>
                  ) : getConnectedServices().length === 0 ? (
                    <div className="empty-state">
                      <AlertTriangle size={48} style={{ color: '#f59e0b' }} />
                      <h3>No Connected Services</h3>
                      <p>
                        You need to connect at least one service to create
                        workflows. Go to the Integrations page to connect
                        services.
                      </p>
                    </div>
                  ) : (
                    <div className="services-grid">
                      {getConnectedServices().map((service) => (
                        <div
                          key={service.id}
                          className={`service-card ${
                            selectedService === service.id ? 'selected' : ''
                          }`}
                          onClick={() => setSelectedService(service.id)}
                        >
                          <div
                            className="service-icon"
                            style={{ color: service.color }}
                          >
                            {service.icon}
                          </div>
                          <div className="service-info">
                            <h5>{service.name}</h5>
                            <p>{service.description}</p>
                          </div>
                          <div className="service-status">
                            <CheckCircle
                              size={16}
                              style={{ color: '#10b981' }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {selectedService && !isWorkflowComplete && (
                <div className="available-steps">
                  <h4>
                    {currentStep === 'select-trigger'
                      ? 'Choose a Trigger'
                      : 'Choose an Action'}
                  </h4>
                  {(() => {
                    const filteredSteps = availableSteps.filter(
                      (step) =>
                        step.type ===
                        (currentStep === 'select-trigger'
                          ? 'trigger'
                          : 'action')
                    );
                    return filteredSteps.length === 0 ? (
                      <div className="empty-state">
                        <AlertTriangle size={48} style={{ color: '#f59e0b' }} />
                        <h3>
                          No{' '}
                          {currentStep === 'select-trigger'
                            ? 'Triggers'
                            : 'Actions'}{' '}
                          Available
                        </h3>
                        <p>
                          No definitions found for the selected service. Please
                          try another service or check backend configurations.
                        </p>
                      </div>
                    ) : (
                      <div className="steps-by-category">
                        {Object.entries(getStepsByCategory(filteredSteps)).map(
                          ([category, steps]) => (
                            <div key={category} className="category-section">
                              <h5 className="category-title">{category}</h5>
                              <div className="category-steps">
                                {steps.map((step) => (
                                  <div
                                    key={step.id}
                                    className="palette-step"
                                    onClick={() => addStepToWorkflow(step)}
                                  >
                                    <div className="step-icon">
                                      {getStepIcon(step.service, step.type)}
                                    </div>
                                    <div className="step-info">
                                      <h6>{step.title}</h6>
                                      <p>{step.description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}

              {isWorkflowComplete && (
                <div className="service-selection">
                  <h4>Workflow Complete</h4>
                  <div className="empty-state">
                    <CheckCircle size={48} style={{ color: '#10b981' }} />
                    <h3>One trigger and one action added</h3>
                    <p>Configure each step and save the workflow.</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="workflow-empty">
              <div className="empty-state">
                <Zap size={48} style={{ color: '#9ca3af' }} />
                <h3>No Workflow Selected</h3>
                <p>
                  Create a new workflow or select an existing one to get started
                </p>
                <button onClick={createNewWorkflow} className="btn btn-primary">
                  <Plus size={16} />
                  Create Your First Workflow
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Configuration Modal */}
      {showConfigModal && configStep && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Configure {configStep.title}</h3>
              <button
                onClick={() => setShowConfigModal(false)}
                className="modal-close"
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <p className="modal-description">{configStep.description}</p>
              <div className="config-form">
                {(() => {
                  const schema = configStep.inputSchema as any;
                  if (!schema || typeof schema !== 'object') return null;
                  // For ClickUp, enforce dropdown order: Team -> Space -> List/ListId, then other fields
                  if (configStep.service === 'clickup') {
                    const keys = Object.keys(schema);
                    const teamKey = keys.includes('teamId')
                      ? 'teamId'
                      : keys.includes('team')
                      ? 'team'
                      : 'teamId';
                    const spaceKey = keys.includes('spaceId')
                      ? 'spaceId'
                      : keys.includes('space')
                      ? 'space'
                      : 'spaceId';
                    const listKey = keys.includes('listId')
                      ? 'listId'
                      : keys.includes('list')
                      ? 'list'
                      : 'listId';
                    const rendered: React.ReactNode[] = [];
                    // Always render team, space, and list dropdowns first (required for ClickUp)
                    rendered.push(renderConfigField(teamKey));
                    rendered.push(renderConfigField(spaceKey));
                    rendered.push(renderConfigField(listKey));
                    // Render remaining fields except the ones handled above
                    keys
                      .filter(
                        (k) =>
                          k !== 'team' &&
                          k !== 'teamId' &&
                          k !== 'space' &&
                          k !== 'spaceId' &&
                          k !== 'list' &&
                          k !== 'listId'
                      )
                      .forEach((k) => {
                        rendered.push(renderConfigField(k));
                      });
                    return rendered;
                  }
                  // Default: render by schema order
                  return Object.entries(schema).map(([key, _]: [string, any]) =>
                    renderConfigField(key)
                  );
                })()}
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowConfigModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button onClick={saveConfig} className="btn btn-primary">
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workflow Details Modal */}
      {showWorkflowDetailsModal && selectedWorkflow && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Workflow Details</h3>
              <button
                onClick={() => setShowWorkflowDetailsModal(false)}
                className="modal-close"
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="workflow-details-form">
                <div className="form-field">
                  <label className="form-label">Workflow Name *</label>
                  <input
                    type="text"
                    value={selectedWorkflow.name}
                    onChange={(e) =>
                      setSelectedWorkflow({
                        ...selectedWorkflow,
                        name: e.target.value,
                      })
                    }
                    className="form-input"
                    placeholder="Enter workflow name..."
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Unique ID *</label>
                  <input
                    type="text"
                    value={selectedWorkflow.uniqueId || ''}
                    onChange={(e) =>
                      setSelectedWorkflow({
                        ...selectedWorkflow,
                        uniqueId: e.target.value,
                      })
                    }
                    className="form-input"
                    placeholder="Enter unique ID (e.g., github-to-slack-issue-alerts)"
                  />
                  <small className="form-help">
                    This ID must be unique and will be used to identify your
                    workflow
                  </small>
                </div>
                <div className="form-field">
                  <label className="form-label">Description</label>
                  <textarea
                    value={selectedWorkflow.description}
                    onChange={(e) =>
                      setSelectedWorkflow({
                        ...selectedWorkflow,
                        description: e.target.value,
                      })
                    }
                    className="form-input"
                    placeholder="Describe your workflow..."
                    rows={3}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowWorkflowDetailsModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button onClick={saveWorkflowDetails} className="btn btn-primary">
                Save Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Validation Modal */}
      {showValidationModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Workflow Validation Required</h3>
              <button
                onClick={() => setShowValidationModal(false)}
                className="modal-close"
              >
                <X size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="validation-content">
                <div className="validation-icon">
                  <AlertTriangle size={48} style={{ color: '#f59e0b' }} />
                </div>
                <h4>Please complete the following before saving:</h4>
                <ul className="validation-errors">
                  {validationErrors.map((error, index) => (
                    <li key={index} className="validation-error">
                      {error}
                    </li>
                  ))}
                </ul>
                <div className="validation-actions">
                  <p>
                    Configure the missing fields by clicking the edit button on
                    each step.
                  </p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowValidationModal(false)}
                className="btn btn-primary"
              >
                I'll Fix These Issues
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkflowDesigner;
