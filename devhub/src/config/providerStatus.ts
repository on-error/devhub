import axios, { AxiosRequestConfig } from 'axios';

type HttpMethod = 'GET' | 'POST';

export interface ProviderRequestSpec {
  method: HttpMethod;
  url: string;
  headers: Record<string, string>;
  data?: unknown;
  validate?: (response: any) => boolean;
}

type StaticSpec = Omit<ProviderRequestSpec, 'validate'> & {
  validate?: (response: any) => boolean;
};

type DynamicBuilder = (token: string) => Promise<ProviderRequestSpec>;

type ProviderStatusConfig =
  | { type: 'static'; build: (token: string) => StaticSpec }
  | { type: 'dynamic'; build: DynamicBuilder };

const defaultValidate = (res: any) => res?.status === 200;

export const providerStatusConfig: Record<string, ProviderStatusConfig> = {
  github: {
    type: 'static',
    build: (token: string) => ({
      method: 'GET',
      url: 'https://api.github.com/user',
      headers: { Authorization: `token ${token}` },
      validate: defaultValidate,
    }),
  },

  slack: {
    type: 'static',
    build: (token: string) => ({
      method: 'POST',
      url: 'https://slack.com/api/auth.test',
      headers: { Authorization: `Bearer ${token}` },
      validate: (res) => defaultValidate(res) && Boolean(res?.data?.ok),
    }),
  },

  notion: {
    type: 'static',
    build: (token: string) => ({
      method: 'GET',
      url: 'https://api.notion.com/v1/users/me',
      headers: {
        Authorization: `Bearer ${token}`,
        'Notion-Version': '2022-06-28',
      },
      validate: defaultValidate,
    }),
  },

  linear: {
    type: 'static',
    build: (token: string) => ({
      method: 'POST',
      url: 'https://api.linear.app/graphql',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      data: { query: '{ viewer { id } }' },
      validate: defaultValidate,
    }),
  },

  trello: {
    type: 'static',
    build: (token: string) => ({
      method: 'GET',
      url: `https://api.trello.com/1/members/me?key=${process.env.TRELLO_CLIENT_ID}&token=${token}`,
      headers: {},
      validate: defaultValidate,
    }),
  },

  asana: {
    type: 'static',
    build: (token: string) => ({
      method: 'GET',
      url: 'https://app.asana.com/api/1.0/users/me',
      headers: { Authorization: `Bearer ${token}` },
      validate: defaultValidate,
    }),
  },

  clickup: {
    type: 'static',
    build: (token: string) => ({
      method: 'GET',
      url: 'https://api.clickup.com/api/v2/user',
      headers: { Authorization: token },
      validate: defaultValidate,
    }),
  },

  jira: {
    type: 'dynamic',
    build: async (token: string) => {
      const accessibleRes = await axios.get(
        'https://api.atlassian.com/oauth/token/accessible-resources',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const cloudId = accessibleRes?.data?.[0]?.id;
      return {
        method: 'GET',
        url: `https://api.atlassian.com/ex/jira/${cloudId}/rest/api/3/myself`,
        headers: { Authorization: `Bearer ${token}` },
        validate: defaultValidate,
      };
    },
  },

  google: {
    type: 'static',
    build: (token: string) => ({
      method: 'GET',
      url: 'https://www.googleapis.com/oauth2/v3/userinfo',
      headers: { Authorization: `Bearer ${token}` },
      validate: defaultValidate,
    }),
  },

  zoom: {
    type: 'static',
    build: (token: string) => ({
      method: 'GET',
      url: 'https://api.zoom.us/v2/users/me',
      headers: { Authorization: `Bearer ${token}` },
      validate: defaultValidate,
    }),
  },

  dropbox: {
    type: 'static',
    build: (token: string) => ({
      method: 'POST',
      url: 'https://api.dropboxapi.com/2/users/get_current_account',
      headers: { Authorization: `Bearer ${token}` },
      data: {},
      validate: defaultValidate,
    }),
  },
};

export async function buildProviderStatusRequest(
  provider: string,
  token: string
): Promise<ProviderRequestSpec> {
  const cfg = providerStatusConfig[provider];
  if (!cfg) {
    throw new Error('Unsupported provider');
  }
  if (cfg.type === 'static') {
    return cfg.build(token);
  }
  return cfg.build(token);
}

export async function executeStatusRequest(spec: ProviderRequestSpec) {
  const axiosConfig: AxiosRequestConfig = {
    method: spec.method,
    url: spec.url,
    headers: spec.headers,
    data: spec.data,
    validateStatus: () => true,
  };
  const res = await axios(axiosConfig);
  const validate = spec.validate ?? defaultValidate;
  return { ok: validate(res), response: res };
}


