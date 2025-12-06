import { Worker } from 'bullmq';
import { bullmqConnection } from '../services/bullmq';

export const actionsWorker = new Worker(
  'actions',
  async (job) => {
    console.log('Processing action', job.data);
    const { workflowId, actionId, actionConfig, payload, userId } = job.data;

    // TODO: Implement action execution logic here

  },
  { connection: bullmqConnection }
);

actionsWorker.on('completed', (job) => {
  console.log('Action completed', job?.id);
});

actionsWorker.on('failed', (job, error) => {
  console.log('Action failed', job?.id, error);
});

actionsWorker.on('error', (error) => {
  console.log('Action worker error', error);
});
