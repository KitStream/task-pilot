import { FastifyInstance, FastifyPluginOptions } from 'fastify';
import { agent } from '../../core/Agent.js';
import { taskEngine } from '../../core/TaskEngine.js';

export default async function taskRoutes(fastify: FastifyInstance, options: FastifyPluginOptions) {
  
  // POST /task/create
  fastify.post('/create', async (request, reply) => {
    const { prompt } = request.body as { prompt: string };
    if (!prompt) {
      return reply.code(400).send({ error: 'Prompt is required' });
    }

    try {
      const task = await agent.processTaskRequest(prompt);
      return task;
    } catch (error: any) {
      fastify.log.error(error);
      return reply.code(500).send({ error: 'Failed to create task', details: error.message });
    }
  });

  // GET /task/list
  fastify.get('/list', async () => {
    return taskEngine.listTasks();
  });

  // GET /task/status/:id
  fastify.get('/status/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const task = taskEngine.getTask(id);
    if (!task) {
      return reply.code(404).send({ error: 'Task not found' });
    }
    return task;
  });

  // POST /task/approve/:id
  fastify.post('/approve/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    try {
      await taskEngine.approveTask(id);
      return { success: true, message: 'Task approved and queued' };
    } catch (error: any) {
      return reply.code(400).send({ error: error.message });
    }
  });
}
