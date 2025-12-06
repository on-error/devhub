import express from 'express';
import gitubOAuth from '../../config/github';
import prisma from '../../lib/prisma';
import authMiddleware from '../../middleware/authMiddelware';
import axios from 'axios';
import { oauthProviders } from '../../config/restConfig';
import { AuthorizationCode } from 'simple-oauth2';
import {
  buildProviderStatusRequest,
  executeStatusRequest,
} from '../../config/providerStatus';
import { z } from 'zod';

interface GithubRepository {
  id: number;
  name: string;
  full_name: string;
  private: boolean;
  description: string;
  created_at: string;
  updated_at: string;
  owner: GithubRepositoryOwner;
}

interface GithubRepositoryOwner {
  login: string;
}

const integrationsRouter = express.Router();

integrationsRouter.get('/:provider/connect', authMiddleware, (req, res) => {
  const { provider } = req.params;
  const { code } = req.query;
  const token = req.headers.authorization?.split(' ')[1];

  const providerConfig =
    oauthProviders[provider as keyof typeof oauthProviders];

  if (!providerConfig) {
    return res.status(400).json({ message: 'Invalid provider' });
  }

  const providerOAuth = new AuthorizationCode({
    client: providerConfig.client,
    auth: providerConfig.auth,
  });

  const authorizationUri = providerOAuth.authorizeURL({
    redirect_uri: `${process.env.BACKEND_NGROK_URL}${providerConfig.callbackURL}`,
    scope: providerConfig.scopes,
    state: JSON.stringify({ token }),
  });

  res.status(200).json({
    message: `${provider} OAuth URL generated`,
    authUrl: authorizationUri,
  });
  // switch (provider) {
  // case 'github':
  //   const authorizationUri = gitubOAuth.authorizeURL({
  //     redirect_uri: `${process.env.BACKEND_NGROK_URL}/api/v1/integrations/github/callback`,
  //     scope: 'repo,user',
  //     state: JSON.stringify({ token })
  //   });
  //   // Return the OAuth URL as JSON instead of redirecting to avoid CORS issues
  //   res.status(200).json({
  //     message: 'GitHub OAuth URL generated',
  //     authUrl: authorizationUri
  //   });
  //   break;
  // default:
  //   res.status(400).json({ message: 'Invalid provider' });
  // }
});

integrationsRouter.get(
  '/:provider/callback',
  authMiddleware,
  async (req, res) => {
    const { provider } = req.params;
    const { code, state } = req.query;
    console.log('process.env.FRONTEND_URL', process.env.FRONTEND_URL);
    try {
      const providerConfig =
        oauthProviders[provider as keyof typeof oauthProviders];
      if (!providerConfig) {
        return res.status(400).json({ message: 'Invalid provider' });
      }
      const providerOAuth = new AuthorizationCode({
        client: providerConfig.client,
        auth: providerConfig.auth,
      });

      console.log('providerConfig', provider, providerConfig);

      const options = {
        code: code as string,
        redirect_uri: `${process.env.BACKEND_NGROK_URL}${providerConfig.callbackURL}`,
      };

      let accessToken;
      if (provider === 'clickup') {
        const response = await axios.post(
          'https://api.clickup.com/api/v2/oauth/token',
          {
            code: code as string,
            redirect_uri: `${process.env.BACKEND_NGROK_URL}${providerConfig.callbackURL}`,
            client_id: providerConfig.client.id,
            client_secret: providerConfig.client.secret,
          },
          {
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );
        accessToken = response.data;
        console.log('accessToken', accessToken);
        const token = await prisma.oAuthToken.create({
          data: {
            token: accessToken.access_token as string,
            provider: provider,
            userId: req.userId,
          },
        });
      } else {
        accessToken = await providerOAuth.getToken(options);
        const token = await prisma.oAuthToken.create({
          data: {
            token: accessToken.token.access_token as string,
            provider: provider,
            userId: req.userId,
          },
        });
      }

      // console.log('provider and token', provider, token);

      res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
      // switch (provider) {
      //   case 'github':
      //     const options = {
      //       code: code as string,
      //       redirect_uri: `${process.env.BACKEND_NGROK_URL}/api/v1/integrations/github/callback`,
      //     }
      //     const accessToken = await gitubOAuth.getToken(options);

      //     await prisma.oAuthToken.create({
      //       data: {
      //         token: accessToken.token.access_token as string,
      //         provider: 'github',
      //         userId: req.userId,
      //       },
      //     });

      //     // res.status(200).json({ message: 'Github connected successfully' });
      //     res.redirect(`${process.env.FRONTEND_URL}/dashboard`);
      //     break;
      //   default:
      //     res.status(400).json({ message: 'Invalid provider' });
      // }
    } catch (error) {
      console.log('error', error);
      res.redirect(`${process.env.FRONTEND_NGROK_URL}/dashboard`);
    }
  }
);

integrationsRouter.get(
  '/:provider/status',
  authMiddleware,
  async (req, res) => {
    const { provider } = req.params;

    try {
      // fetch stored token for this user/provider
      const oAuthToken = await prisma.oAuthToken.findFirst({
        where: { userId: req.userId, provider },
      });
      if (!oAuthToken) {
        return res.status(400).json({ message: `${provider} not connected` });
      }

      // build and execute provider-specific status request
      const spec = await buildProviderStatusRequest(provider, oAuthToken.token);
      const result = await executeStatusRequest(spec);

      if (provider === 'clickup') {
        console.log('result', result);
      }

      return res
        .status(200)
        .json({ message: `${provider} connection status`, isValid: result.ok });
    } catch (error) {
      return res.status(500).json({ message: 'Internal server error' });
    }
  }
);

integrationsRouter.delete('/:provider', authMiddleware, async (req, res) => {
  const { provider } = req.params;
  const userId = req.userId;

  try {
    switch (provider) {
      case 'github':
        const deleteOAuthToken = await prisma.oAuthToken.deleteMany({
          where: { userId, provider: 'github' },
        });
        if (deleteOAuthToken.count === 0) {
          return res.status(400).json({ message: 'GitHub not connected' });
        }

        res.status(200).json({ message: 'GitHub disconnected successfully' });
        break;
      default:
        res.status(400).json({ message: 'Invalid provider' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

// create integrations
integrationsRouter.post('/', authMiddleware, async (req, res) => {
  const { integrations } = req.body;

  try {
    // integrations is array of objects with name, description, idName. Adding zod to validate that.
    const schema = z.array(
      z.object({
        name: z.string(),
        description: z.string(),
        providerName: z.string(),
      })
    );

    const validated = schema.safeParse(integrations);

    if (!validated.success) {
      console.log(validated.error);
      return res
        .status(400)
        .json({ message: 'Invalid request body', errors: validated.error });
    }

    const integration = await prisma.integration.createMany({
      data: validated.data,
    });

    res.status(200).json({
      message: 'Integrations created successfully',
      integrations: integration,
    });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
    console.log(err);
  }
});

// get all integrations
integrationsRouter.get('/', authMiddleware, async (req, res) => {
  const userId = req.userId;
  const integrations = await prisma.integration.findMany();
  res.status(200).json({ integrations });
});

integrationsRouter.post(
  '/triggerDefinitions',
  authMiddleware,
  async (req, res) => {
    const { triggerDefinitions } = req.body;

    const schema = z.array(
      z.object({
        name: z.string(),
        key: z.string(),
        description: z.string(),
        provider: z.string(),
        inputSchema: z.any(),
        samplePayload: z.any(),
      })
    );

    const validated = schema.safeParse(triggerDefinitions);
    if (!validated.success) {
      console.log(validated.error);
      return res
        .status(400)
        .json({ message: 'Invalid request body', errors: validated.error });
    }

    try {
      const providers = await prisma.integration.findMany({
        select: {
          id: true,
          providerName: true,
        },
      });

      const providersMap = new Map(
        providers.map((provider) => [provider.providerName, provider.id])
      );

      const triggerDefinitionsWithProviderId = validated.data.map(
        (definition) => ({
          name: definition.name,
          key: definition.key,
          description: definition.description,
          inputSchema: definition.inputSchema,
          samplePayload: definition.samplePayload,
          providerId: providersMap.get(definition.provider) as string,
        })
      );

      const triggerDefinition = await prisma.triggerDefinition.createMany({
        data: triggerDefinitionsWithProviderId,
      });
      res.status(200).json({
        message: 'Trigger definitions created successfully',
        triggerDefinition,
      });
    } catch (err) {
      res.status(500).json({ message: 'Internal server error' });
      console.log(err);
    }
  }
);

integrationsRouter.post(
  '/actionDefinitions',
  authMiddleware,
  async (req, res) => {
    const { actionDefinitions } = req.body;

    const schema = z.array(
      z.object({
        name: z.string(),
        key: z.string(),
        description: z.string(),
        provider: z.string(),
        inputSchema: z.any(),
        samplePayload: z.any(),
      })
    );

    const validated = schema.safeParse(actionDefinitions);
    if (!validated.success) {
      console.log(validated.error);
      return res
        .status(400)
        .json({ message: 'Invalid request body', errors: validated.error });
    }

    try {
      const providers = await prisma.integration.findMany({
        select: {
          id: true,
          providerName: true,
        },
      });
      const providersMap = new Map(
        providers.map((provider) => [provider.providerName, provider.id])
      );
      const actionDefinitionsWithProviderId = validated.data.map(
        (definition) => ({
          name: definition.name,
          key: definition.key,
          description: definition.description,
          inputSchema: definition.inputSchema,
          samplePayload: definition.samplePayload,
          providerId: providersMap.get(definition.provider) as string,
        })
      );

      const actionDefinition = await prisma.actionDefinition.createMany({
        data: actionDefinitionsWithProviderId,
      });
      res.status(200).json({
        message: 'Action definitions created successfully',
        actionDefinition,
      });
    } catch (err) {
      res.status(500).json({ message: 'Internal server error' });
      console.log(err);
    }
  }
);

// get all trigger definitions
integrationsRouter.get(
  '/triggerDefinitions',
  authMiddleware,
  async (req, res) => {
    const { provider } = req.query;

    try {
      const triggerDefinitions = await prisma.triggerDefinition.findMany({
        where: provider
          ? {
              providerId: provider as string,
            }
          : {},
      });
      res.status(200).json({ triggerDefinitions });
    } catch (err) {
      res.status(500).json({ message: 'Internal server error' });
      console.log(err);
    }
  }
);

// get all action definitions
integrationsRouter.get(
  '/actionDefinitions',
  authMiddleware,
  async (req, res) => {
    const { provider } = req.query;

    try {
      const actionDefinitions = await prisma.actionDefinition.findMany({
        where: provider
          ? {
              providerId: provider as string,
            }
          : {},
      });
      res.status(200).json({ actionDefinitions });
    } catch (err) {
      res.status(500).json({ message: 'Internal server error' });
      console.log(err);
    }
  }
);

integrationsRouter.get('/githubRepos', authMiddleware, async (req, res) => {
  const userId = req.userId;
  const oAuthToken = await prisma.oAuthToken.findFirst({
    where: { userId, provider: 'github' },
  });
  if (!oAuthToken) {
    return res.status(400).json({ message: 'GitHub not connected' });
  }

  const response = await axios.get('https://api.github.com/user/repos', {
    headers: {
      Authorization: `Bearer ${oAuthToken.token}`,
      Accept: 'application/vnd.github+json',
    },
    params: {
      visibility: 'all',
      affiliation: 'owner,collaborator,organization_member',
    },
  });

  const repos = response.data.map((repo: GithubRepository) => {
    return {
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      private: repo.private,
      description: repo.description,
      created_at: repo.created_at,
      updated_at: repo.updated_at,
      owner: repo.owner.login,
    };
  });

  res.status(200).json({ repos });
});

export default integrationsRouter;
