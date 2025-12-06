import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import router from './routes';
import './workers';

dotenv.config();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);

app.use('/api', router);

// add socket using express
const server = app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT} helo`);
});
