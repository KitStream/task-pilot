import { nanoid } from 'nanoid';
import cron from 'node-cron';
import { Task, TaskSpec, TaskStatus, ITool } from '../types/task.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

import { GitHubPlugin } from '../plugins/GitHubPlugin.js';

export class TaskEngine {
  private tasks: Map<string, Task> = new Map();
  private tools: Map<string, ITool> = new Map();
  private schedules: Map<string, cron.ScheduledTask> = new Map();

  constructor() {
    this.registerDefaultTools();
    this.registerTool(new GitHubPlugin());
  }

  private registerDefaultTools() {
    this.registerTool({
      name: 'shell',
      description: 'Executes shell commands',
      execute: async (args: { command: string }) => {
        try {
          const { stdout, stderr } = await execAsync(args.command);
          return { success: true, output: stdout || stderr };
        } catch (error: any) {
          return { success: false, output: error.message };
        }
      },
    });
  }

  registerTool(tool: ITool) {
    this.tools.set(tool.name, tool);
  }

  createTask(spec: TaskSpec): Task {
    const task: Task = {
      id: nanoid(),
      spec,
      status: 'pending_approval',
      createdAt: new Date(),
      updatedAt: new Date(),
      logs: [],
    };
    this.tasks.set(task.id, task);

    if (spec.schedule) {
      this.scheduleTask(task.id, spec.schedule);
    }

    return task;
  }

  private scheduleTask(id: string, expression: string) {
    const scheduledTask = cron.schedule(expression, () => {
      this.executeTask(id);
    });
    this.schedules.set(id, scheduledTask);
    const task = this.tasks.get(id);
    if (task) task.status = 'scheduled';
  }

  async approveTask(id: string) {
    const task = this.tasks.get(id);
    if (!task) throw new Error('Task not found');
    if (task.status !== 'pending_approval') throw new Error('Task not in pending_approval status');
    
    if (task.spec.schedule) {
       task.status = 'scheduled';
    } else {
       // Run immediately if no schedule
       this.executeTask(id);
    }
    task.updatedAt = new Date();
  }

  async executeTask(id: string) {
    const task = this.tasks.get(id);
    if (!task) return;

    task.status = 'running';
    task.logs.push(`[${new Date().toISOString()}] Starting execution...`);

    try {
      for (const step of task.spec.steps) {
        task.logs.push(`[${new Date().toISOString()}] Executing step: ${step.description}`);
        const tool = this.tools.get(step.tool);
        if (!tool) {
          throw new Error(`Tool ${step.tool} not found`);
        }
        const result = await tool.execute(step.args);
        task.logs.push(`Result: ${result.success ? 'Success' : 'Failed'}\nOutput: ${result.output}`);
        if (!result.success) {
          throw new Error(`Step ${step.id} failed: ${result.output}`);
        }
      }
      task.status = 'completed';
    } catch (error: any) {
      task.status = 'failed';
      task.logs.push(`Error: ${error.message}`);
    } finally {
      task.updatedAt = new Date();
    }
  }

  getTask(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  listTasks(): Task[] {
    return Array.from(this.tasks.values());
  }
}

export const taskEngine = new TaskEngine();
