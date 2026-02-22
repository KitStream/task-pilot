import Fastify from 'fastify';
import taskRoutes from './api/routes/task.js';
import dotenv from 'dotenv';

dotenv.config();

const fastify = Fastify({
  logger: true,
});

// Root route
fastify.get('/', async () => {
  return { status: 'ForgeAgent API is running' };
});

// Register routes
fastify.register(taskRoutes, { prefix: '/task' });

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3000');
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server listening on http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
