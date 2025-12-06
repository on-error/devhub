import { Queue } from 'bullmq';
import redis from './redis';

const bullmqConnection = redis.duplicate();

bullmqConnection.options.maxRetriesPerRequest = null;
bullmqConnection.options.enableReadyCheck = true;

const webhooksQueue = new Queue('webhooks', { connection: bullmqConnection });
const actionsQueue = new Queue('actions', { connection: bullmqConnection });

export { webhooksQueue, actionsQueue, bullmqConnection };
