import express from 'express';
import prisma from '../../lib/prisma';
import { z } from 'zod';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const userRouter = express.Router();
const issuer = 'devhub-backend';
const audience = 'devhub-backend';

userRouter.post('/signup', async (req, res) => {
  const { email, password, name } = req.body;

  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
    name: z.string().min(1),
  });

  const validated = schema.safeParse(req.body);

  if (!validated.success) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({ data: { email, password: hashedPassword, name } });
  
    res.status(200).json({ message: 'User created successfully', id: user.id });
  } catch (error) {
    return res.status(500).json({ message: 'Internal server error' });
  }

});


userRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
  });

  const validated = schema.safeParse(req.body);

  if (!validated.success) {
    return res.status(400).json({ message: 'Invalid request body' });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(400).json({ message: 'User not found' });
  }

  const isPasswordValid = await bcrypt.compare(password, user?.password ?? '');
  if (!isPasswordValid) {
    return res.status(400).json({ message: 'Invalid username orpassword' });
  }

  const token = jwt.sign({ id: user.id, name: user.name }, process.env.JWT_SECRET as string, {
    expiresIn: '24h',
    issuer,
    audience,
  });

  res.status(200).json({ token, name: user.name, userId: user.id, message: 'Login successful' });
});


export default userRouter;