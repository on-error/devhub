export const integrationProviders = [
  {
    "id": 'github',
    "name": 'GitHub',
    "key": 'github',
    "logoUrl":
      'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png',
    "description": 'Track repository events and issues from GitHub.',
  },
  {
    "id": 'slack',
    "name": 'Slack',
    "key": 'slack',
    "logoUrl":
      'https://a.slack-edge.com/80588/marketing/img/icons/icon_slack_hash_colored.png',
    "description": 'Send messages and automate notifications on Slack.',
  },
  {
    "id": 'notion',
    "name": 'Notion',
    "key": 'notion',
    "logoUrl":
      'https://upload.wikimedia.org/wikipedia/commons/e/e9/Notion-logo.svg',
    "description": 'Create and update pages in Notion databases.',
  },
  {
    "id:": 'linear',
    "name": 'Linear',
    "key": 'linear',
    "logoUrl": 'https://linear.app/_next/static/media/linear-logo.7f2a9b16.svg',
    "description": 'Track issues, projects, and sprints with Linear.',
  },
  {
    "id": 'asana',
    "name": 'Asana',
    "key": 'asana',
    "logoUrl":
      'https://upload.wikimedia.org/wikipedia/commons/7/7e/Asana_logo.png',
    "description": 'Manage projects, tasks, and workflows with Asana.',
  },
  {
    "id": 'clickup',
    "name": 'ClickUp',
    "key": 'clickup',
    "logoUrl": 'https://clickup.com/images/brand-assets/logo-gradient.png',
    "description": 'Organize tasks and automate workflows with ClickUp.',
  },
  {
    "id": 'jira',
    "name": 'Jira',
    "key": 'jira',
    "logoUrl": 'https://wac-cdn.atlassian.com/assets/img/favicons/jira.png',
    "description": 'Track software development progress with Jira.',
  },
  {
    "id": 'google',
    "name": 'Google',
    "key": 'google',
    "logoUrl":
      'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg',
    "description": 'Integrate with Google Drive, Docs, and Gmail.',
  },
  {
    "id": 'zoom',
    "name": 'Zoom',
    "key": 'zoom',
    "logoUrl": 'https://st1.zoom.us/zoom.ico',
    "description": 'Automate meeting management with Zoom.',
  },
  {
    "id": 'dropbox',
    "name": 'Dropbox',
    "key": 'dropbox',
    "logoUrl":
      'https://cfl.dropboxstatic.com/static/images/favicon-vfl8lUR9B.ico',
    "description": 'Store and sync files via Dropbox.',
  },
];

export const triggerDefinitions = [
  {
    "id": "trig_github_issue_created",
    "name": "Issue Created",
    "key": "issue_created",
    "description": "Triggered when a new issue is created.",
    "provider": "github",
    "inputSchema": { "repo": "string" },
    "samplePayload": { "action": "opened", "issue": { "title": "Bug found" } },
  },
  {
    "id": "trig_github_pr_merged",
    "name": "Pull Request Merged",
    "key": "pr_merged",
    "description": "Triggered when a pull request is merged.",
    "provider": "github",
    "inputSchema" : { "repo": "string" },
    "samplePayload" : { "action": "closed", "pull_request": { "merged": true } },
  },

  {
    "id": "trig_notion_page_updated",
    "name": "Page Updated",
    "key": "page_updated",
    "description": "Triggered when a Notion page is updated.",
    "provider": "notion",
    "inputSchema": { "databaseId": "string" },
    "samplePayload": {
      "object": "page",
      "properties": { "title": "Updated project notes" },
    },
  },

  {
    "id": "trig_linear_issue_created",
    "name": "Issue Created",
    "key": 'issue_created',
    "description": "Triggered when a new issue is created in Linear.",
    "provider": "linear",
    "inputSchema": { "teamId": "string" },
    "samplePayload": { "action": "created", "issue": { "title": "Linear bug task" } },
  },

  {
    "id": "trig_jira_ticket_created",
    "name": "Ticket Created",
    "key": "ticket_created",
    "description": "Triggered when a Jira ticket is created.",
    "provider": "jira",
    "inputSchema": { "projectKey": "string" },
    "samplePayload": { "issue": { "key": "JRA-123", "summary": "API issue" } },
  },

  {
    "id": "trig_asana_task_completed",
    "name": 'Task Completed',
    "key": "task_completed",
    "description": "Triggered when an Asana task is marked complete.",
    "provider": "asana",
    "inputSchema": { "workspace": "string" },
    "samplePayload": { "task": { "name": "Design mockups", "completed": true } },
  },

  {
    "id": "trig_clickup_task_created",
    "name": "Task Created",
    "key": "task_created",
    "description": "Triggered when a new ClickUp task is created.",
    "provider": "clickup",
    "inputSchema": { "spaceId": "string" },
    "samplePayload": { "task": { "name": "Write docs" } },
  },
];

export const actionDefinitions = [
  {
    "id": "act_github_create_issue",
    "name": "Create Issue",
    "key": "create_issue",
    "description": "Create a new issue in a repository.",
    "provider": "github",
    "inputSchema": { "repo": "string", "title": "string", "body": "string" },
    "samplePayload": { "title": "Fix bug", "body": "Reproduce steps..." },
  },

  {
    "id": "act_slack_send_message",
    "name": "Send Message",
    "key": "send_message",
    "description": "Send a message to a Slack channel.",
    "provider": "slack",
    "inputSchema": { "channel": "string", "message": "string" },
    "samplePayload": { "channel": "#general", "text": "New GitHub issue created!" },
  },

  {
    "id": "act_notion_create_page",
    "name": "Create Page",
    "key": "create_page",
    "description": "Create a new page in a Notion database.",
    "provider": "notion",
    "inputSchema": { "databaseId": "string", "title": "string", "content": "string" },
    "samplePayload": { "title": "New project", "content": "Initial draft" },
  },

  {
    "id": "act_linear_create_issue",
    "name": "Create Issue",
    "key": "create_issue",
    "description": "Create a new issue in Linear.",
    "provider": "linear",
    "inputSchema": { "teamId": "string", "title": "string", "description": "string" },
    "samplePayload": { "title": "Fix login issue", "description": "Steps to reproduce" },
  },

  {
    "id": "act_jira_create_ticket",
      "name": "Create Ticket",
    "key": "create_ticket",
    "description": "Create a new Jira ticket.",
    "provider": "jira",
    "inputSchema": {
      "projectKey": "string",
      "summary": "string",
      "description": "string",
    },
    "samplePayload": {
      "summary": "Add search feature",
      "description": "Allow global search",
    },
  },

  {
    "id": "act_asana_create_task",
    "name": "Create Task",
    "key": "create_task",
    "description": "Create a new Asana task.",
    "provider": "asana",
    "inputSchema": { "workspace": "string", "name": "string", "notes": "string" },
    "samplePayload": { "name": "Update landing page", "notes": "Add animations" },
  },

  {
    "id": "act_clickup_create_task",
    "name": "Create Task",
    "key": "create_task",
    "description": "Create a new ClickUp task.",
    "provider": "clickup",
    "inputSchema": { "listId": "string", "name": "string", "description": "string" },
    "samplePayload": { "name": "Prepare report", "description": "Monthly metrics" },
  },

  {
    "id": "act_google_create_doc",
    "name": "Create Google Doc",
    "key": "create_doc",
    "description": "Create a new document in Google Docs.",
    "provider": "google",
    "inputSchema": { "title": "string", "content": "string" },
    "samplePayload": { "title": "Meeting Notes", "content": "Summary..." },
  },

  {
    "id": "act_zoom_create_meeting",
    "name": "Create Meeting",
    "key": "create_meeting",
    "description": "Schedule a new Zoom meeting.",
    "provider": "zoom",
    "inputSchema": { "topic": "string", "start_time": "string", "duration": "number" },
    "samplePayload": { "topic": "Sprint Review", "start_time": "2025-10-20T10:00:00Z", "duration": 60 },
  },

  {
    "id": "act_dropbox_upload_file",
    "name": "Upload File",
    "key": "upload_file",
    "description": "Upload a file to Dropbox.",
    "provider": "dropbox",
    "inputSchema": { "path": "string", "fileName": "string" },
    "samplePayload": { "path": "/docs", "fileName": "report.pdf" },
  },
];
