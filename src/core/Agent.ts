import { llmService } from '../utils/llm.js';
import { taskEngine } from './TaskEngine.js';
import { Task } from '../types/task.js';

export class Agent {
  async processTaskRequest(prompt: string): Promise<Task> {
    // 1. Generate task spec from LLM
    const spec = await llmService.generateTaskSpec(prompt);

    // 2. Create task in engine (status: pending_approval)
    const task = taskEngine.createTask(spec);

    return task;
  }
}

export const agent = new Agent();
