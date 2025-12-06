import { Worker } from 'bullmq';
import { actionsQueue, bullmqConnection } from '../services/bullmq';
import prisma from '../lib/prisma';

export const webhooksWorker = new Worker(
  'webhooks',
  async (job) => {
    console.log('Processing webhook', job.data);
    const { provider, event, payload, userId } = job.data;

    const workflows = await prisma.workflow.findMany({
      where: {
        userId: userId,
        trigger: {
          key: event,
          provider: {
            providerName: provider,
          },
        },
      },
    });

    for (const workflow of workflows) {
      await actionsQueue.add('executeAction', {
        workflowId: workflow.id,
        actionId: workflow.actionId,
        actionConfig: workflow.actionConfig,
        payload: payload,
        userId: userId,
      });
    }
  },
  { connection: bullmqConnection }
);

webhooksWorker.on('completed', (job) => {
  console.log('Webhook completed', job.id);
});

webhooksWorker.on('failed', (job, error) => {
  console.log('Webhook failed', job?.id, error);
});

webhooksWorker.on('error', (error) => {
  console.log('Webhook worker error', error);
});
