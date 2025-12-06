// TODO: implement webhooks for workflows
// TODO: Add API to fetch all github repos for a user
// TODO: Add repo frontend change as well.
// TODO: ADD bullMQ and redis.
// TODO: Add verification as well

import axios from 'axios';
import prisma from '../../lib/prisma';
import { Router } from 'express';
import authMiddleware from '../../middleware/authMiddelware';
import { webhooksQueue } from '../../services/bullmq';

const webhooksRouter = Router();

webhooksRouter.post('/github', async (req, res) => {
  const { userId, repo, owner } = req.body;
  const eventType = req.headers['x-github-event'];
  const signature = req.headers['x-hub-signature-256'];
  console.log('GITHUB WEBHOOK req.body', req.body, eventType);
  // const webhook = await registerGithubWebhook(userId, repo, owner);
  // res.status(200).json({ webhook });
  await webhooksQueue.add('processWebhook', {
    userId,
    repo,
    owner,
  });
});

webhooksRouter.post('/clickup', async (req, res) => {
  const { userId, spaceId, listId } = req.body;
  console.log('CLICKUP WEBHOOK req.body', req.body);
  // const webhook = await registerClickupWebhook(userId, spaceId, listId);
  // res.status(200).json({ webhook });
  await webhooksQueue.add('processWebhook', {
    userId,
    spaceId,
    listId,
  });
});

export const registerClickupWebhook = async (
  userId: string,
  teamId: string,
  spaceId: string,
  listId: string
) => {
  const oAuthToken = await prisma.oAuthToken.findFirst({
    where: { userId, provider: 'clickup' },
  });
  if (!oAuthToken) {
    throw new Error('Clickup not connected');
  }

  const webhook = await prisma.registeredWebhook.findFirst({
    where: {
      userId: userId,
      provider: 'clickup',
      resource: `team/${teamId}/list/${listId}`,
      resourceId: `${listId}`,
    },
  });
  if (webhook) {
    return webhook;
  }

  const response = await axios.post(
    `https://api.clickup.com/api/v2/team/${teamId}/webhook`,
    {
      name: 'new-webhook',
      endpoint: `${process.env.BACKEND_NGROK_URL}/api/v1/webhooks/clickup`,
      events: ['taskCreated', 'taskUpdated', 'taskDeleted'],
      listId: listId,
      secret: 'secret',
    },
    {
      headers: {
        Authorization: `Bearer ${oAuthToken.token}`,
        Accept: 'application/json',
      },
    }
  );

  console.log('registerClickupWebhook response', response.data);
  await prisma.registeredWebhook.create({
    data: {
      provider: 'clickup',
      externalId: `${response.data.id}`,
      userId: userId,
      resource: `team/${teamId}/list/${listId}`,
      resourceId: `${listId}`,
      events: ['taskCreated', 'taskUpdated', 'taskDeleted'],
      secret: response.data.webhook.secret,
    },
  });
};

export const registerGithubWebhook = async (
  userId: string,
  repo: string,
  owner: string,
  fullRepoName: string,
  repoId: string
) => {
  const oAuthToken = await prisma.oAuthToken.findFirst({
    where: { userId, provider: 'github' },
  });
  if (!oAuthToken) {
    throw new Error('GitHub not connected');
  }
  const response = await axios.post(
    `https://api.github.com/repos/${owner}/${repo}/hooks`,
    {
      name: 'web',
      active: true,
      events: ['push', 'issues', 'pull_request', 'issue_comment'],
      config: {
        url: `${process.env.BACKEND_NGROK_URL}/api/v1/webhooks/github`,
        secret: 'secret',
        content_type: 'json',
      },
    },
    {
      headers: {
        Authorization: `Bearer ${oAuthToken.token}`,
        Accept: 'application/vnd.github+json',
      },
    }
  );
  console.log('registerWebhook response', response.data);
  await prisma.registeredWebhook.create({
    data: {
      provider: 'github',
      externalId: `${response.data.id}`,
      userId: userId,
      resource: fullRepoName,
      resourceId: `${repoId}`,
      events: ['push', 'issues', 'pull_request', 'issue_comment'],
      secret: 'secret',
    },
  });

  return response.data;
};

export default webhooksRouter;
