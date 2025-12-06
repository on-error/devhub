import { Router } from 'express';
import authMiddleware from '../../middleware/authMiddelware';
import prisma from '../../lib/prisma';
import axios from 'axios';

const integrationApiRouter = Router();

integrationApiRouter.get('/clickup/teams', authMiddleware, async (req, res) => {
  const userId = req.userId;
  const oAuthToken = await prisma.oAuthToken.findFirst({
    where: { userId, provider: 'clickup' },
  });
  if (!oAuthToken) {
    return res.status(400).json({ message: 'Clickup not connected' });
  }
  const response = await axios.get('https://api.clickup.com/api/v2/team', {
    headers: { Authorization: `Bearer ${oAuthToken.token}` },
  });

  console.log('integration api response = TEAMs', response.data);
  const teams = response.data.teams.map((team: any) => {
    return {
      id: team.id,
      name: team.name,
      private: team.private,
    };
  });

  res.status(200).json({ teams });
});

integrationApiRouter.get(
  '/clickup/:teamId/spaces',
  authMiddleware,
  async (req, res) => {
    const userId = req.userId;
    const { teamId } = req.params;
    const oAuthToken = await prisma.oAuthToken.findFirst({
      where: { userId, provider: 'clickup' },
    });
    if (!oAuthToken) {
      return res.status(400).json({ message: 'Clickup not connected' });
    }

    const response = await axios.get(
      `https://api.clickup.com/api/v2/team/${teamId}/space`,
      {
        headers: { Authorization: `Bearer ${oAuthToken.token}` },
      }
    );

    console.log('integration api response = SPACES', response.data.spaces);
    const spaces = response.data.spaces.map((space: any) => {
      return {
        id: space.id,
        name: space.name,
        // lists: space.lists.map((list: any) => {
        //   return {
        //     id: list.id,
        //     name: list.name,
        //   };
        // }),
      };
    });

    res.status(200).json({ spaces });
  }
);

integrationApiRouter.get(
  '/clickup/:spaceId/lists',
  authMiddleware,
  async (req, res) => {
    const userId = req.userId;
    const { spaceId } = req.params;
    const oAuthToken = await prisma.oAuthToken.findFirst({
      where: { userId, provider: 'clickup' },
    });
    if (!oAuthToken) {
      return res.status(400).json({ message: 'Clickup not connected' });
    }

    const response = await axios.get(
      `https://api.clickup.com/api/v2/space/${spaceId}/list`,
      {
        headers: { Authorization: `Bearer ${oAuthToken.token}` },
      }
    );
    console.log('integration api response = LISTS', response.data.lists);
    const lists = response.data.lists.map((list: any) => {
      return {
        id: list.id,
        name: list.name,
      };
    });
    res.status(200).json({ lists });
  }
);
// integrationApiRouter.get('/clickup/lists', authMiddleware, async (req, res) => {
//   const { userId } = req.body;
//   const oAuthToken = await prisma.oAuthToken.findFirst({
//     where: { userId, provider: 'clickup' },
//   });
//   if (!oAuthToken) {
//     return res.status(400).json({ message: 'Clickup not connected' });
//   }
//   const response = await axios.get('https://api.clickup.com/api/v2/list', {
//     headers: { Authorization: `Bearer ${oAuthToken.token}` },
//   });
//   const lists = response.data.map((list: any) => {
//     return {
//       id: list.id,
//       name: list.name,
//     };
//   });
//   res.status(200).json({ lists });
// });

export default integrationApiRouter;
