// src/config/oauthProviders.ts

export const oauthProviders = {
  github: {
    client: {
      id: process.env.GITHUB_CLIENT_ID as string,
      secret: process.env.GITHUB_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://github.com',
      authorizePath: '/login/oauth/authorize',
      tokenPath: '/login/oauth/access_token',
    },
    scopes: 'repo user',
    callbackURL: '/api/v1/integrations/github/callback',
  },

  slack: {
    client: {
      id: process.env.SLACK_CLIENT_ID as string,
      secret: process.env.SLACK_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://slack.com',
      authorizePath: '/oauth/v2/authorize',
      tokenPath: '/api/oauth.v2.access',
    },
    scopes: 'chat:write users:read channels:read groups:read',
    callbackURL: '/api/v1/integrations/slack/callback',
  },

  notion: {
    client: {
      id: process.env.NOTION_CLIENT_ID as string,
      secret: process.env.NOTION_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://api.notion.com',
      authorizePath: '/v1/oauth/authorize',
      tokenPath: '/v1/oauth/token',
    },
    scopes: 'read,write',
    callbackURL: '/api/v1/integrations/notion/callback',
  },

  linear: {
    client: {
      id: process.env.LINEAR_CLIENT_ID as string,
      secret: process.env.LINEAR_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://api.linear.app',
      authorizePath: '/oauth/authorize',
      tokenPath: '/oauth/token',
    },
    scopes: 'read write',
    callbackURL: '/api/v1/integrations/linear/callback',
  },

  trello: {
    client: {
      id: process.env.TRELLO_CLIENT_ID as string,
      secret: process.env.TRELLO_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://trello.com',
      authorizePath: '/1/authorize',
      tokenPath: '/1/OAuthGetAccessToken',
    },
    scopes: 'read,write,account',
    callbackURL: '/api/v1/integrations/trello/callback',
  },

  asana: {
    client: {
      id: process.env.ASANA_CLIENT_ID as string,
      secret: process.env.ASANA_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://app.asana.com',
      authorizePath: '/-/oauth_authorize',
      tokenPath: '/-/oauth_token',
    },
    scopes: 'default',
    callbackURL: '/api/v1/integrations/asana/callback',
  },

  clickup: {
    client: {
      id: process.env.CLICKUP_CLIENT_ID as string,
      secret: process.env.CLICKUP_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://app.clickup.com',
      authorizePath: '/api',
      tokenPath: '/api/v2/oauth/token',
    },
    scopes: 'tasks:read tasks:write',
    callbackURL: '/api/v1/integrations/clickup/callback',
  },

  jira: {
    client: {
      id: process.env.JIRA_CLIENT_ID as string,
      secret: process.env.JIRA_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://auth.atlassian.com',
      authorizePath: '/authorize',
      tokenPath: '/oauth/token',
    },
    scopes: 'read:jira-work write:jira-work read:jira-user offline_access',
    callbackURL: '/api/v1/integrations/jira/callback',
  },

  google: {
    client: {
      id: process.env.GOOGLE_CLIENT_ID as string,
      secret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://accounts.google.com',
      authorizePath: '/o/oauth2/v2/auth',
      tokenPath: '/oauth2/v4/token',
    },
    scopes:
      'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/documents',
    callbackURL: '/api/v1/integrations/google/callback',
  },

  zoom: {
    client: {
      id: process.env.ZOOM_CLIENT_ID as string,
      secret: process.env.ZOOM_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://zoom.us',
      authorizePath: '/oauth/authorize',
      tokenPath: '/oauth/token',
    },
    scopes: 'meeting:read meeting:write user:read user:write',
    callbackURL: '/api/v1/integrations/zoom/callback',
  },

  dropbox: {
    client: {
      id: process.env.DROPBOX_CLIENT_ID as string,
      secret: process.env.DROPBOX_CLIENT_SECRET as string,
    },
    auth: {
      tokenHost: 'https://www.dropbox.com',
      authorizePath: '/oauth2/authorize',
      tokenPath: '/oauth2/token',
    },
    scopes: 'files.metadata.read files.content.write files.content.read',
    callbackURL: '/api/v1/integrations/dropbox/callback',
  },
} as const;
