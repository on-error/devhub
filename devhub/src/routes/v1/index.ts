import express from 'express';
import userRouter from './user';
import integrationsRouter from './integrations';
import workflowRouter from './workflows';
import webhooksRouter from './webhooks';
import integrationApiRouter from './integrationApi';

const v1Router = express.Router();

v1Router.get('/', (req, res) => {
  res.status(200).json({ message: 'Hello World' });
});

v1Router.use('/user', userRouter);
v1Router.use('/integrations', integrationsRouter);
v1Router.use('/workflows', workflowRouter);
v1Router.use('/webhooks', webhooksRouter);
v1Router.use('/integrationApi', integrationApiRouter);

export default v1Router;

// commads to add prisma to the project
// npx prisma generate
// npx prisma migrate dev --name init
// npx prisma studio
// npx prisma migrate dev --name add-user-model
// npx prisma migrate dev --name add-user-model
