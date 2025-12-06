import IORedis from 'ioredis';

const redis = new IORedis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT as string) || 6379,
});

redis.on('connect', () => {
  console.log('Connected to Redis');
});

export default redis;
