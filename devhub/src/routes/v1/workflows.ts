import { Router } from 'express';
import { z } from 'zod';
import authMiddleware from '../../middleware/authMiddelware';
import prisma from '../../lib/prisma';
import { registerClickupWebhook, registerGithubWebhook } from './webhooks';

const workflowRouter = Router();

workflowRouter.post('/', authMiddleware, async (req, res) => {
  const { workflow } = req.body;

  const schema = z.object({
    name: z.string(),
    triggerId: z.string(),
    actionId: z.string(),
    triggerConfig: z.any(),
    actionConfig: z.any(),
  });
  const validated = schema.safeParse(workflow);
  if (!validated.success) {
    console.log(validated.error);
    res
      .status(400)
      .json({ message: 'Invalid request body', errors: validated.error });
    return;
  }

  try {
    if (validated.data.triggerConfig.repo) {
      const webhook = await registerGithubWebhook(
        req.userId,
        validated.data.triggerConfig.repoName,
        validated.data.triggerConfig.repoOwner,
        validated.data.triggerConfig.repo,
        validated.data.triggerConfig.repoId
      );
    } else if (
      validated.data.triggerConfig.spaceId &&
      validated.data.triggerConfig.listId
    ) {
      const webhook = await registerClickupWebhook(
        req.userId,
        validated.data.triggerConfig.teamId,
        validated.data.triggerConfig.spaceId,
        validated.data.triggerConfig.listId
      );
    }
    const newWorkflow = await prisma.workflow.create({
      data: {
        name: validated.data.name,
        triggerId: validated.data.triggerId,
        actionId: validated.data.actionId,
        triggerConfig: validated.data.triggerConfig,
        actionConfig: validated.data.actionConfig,
        userId: req.userId,
      },
    });

    res.status(200).json({
      message: 'Workflow created successfully',
      workflow: newWorkflow,
    });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
    console.log(err);
  }
});

workflowRouter.get('/', authMiddleware, async (req, res) => {
  const workflows = await prisma.workflow.findMany({
    where: {
      userId: req.userId,
    },
  });
  res.status(200).json({ workflows });
});

workflowRouter.delete('/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const workflow = await prisma.workflow.delete({
    where: {
      id: id,
    },
  });
  res.status(200).json({ message: 'Workflow deleted successfully' });
});

export default workflowRouter;
