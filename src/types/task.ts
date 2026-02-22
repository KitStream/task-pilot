export type TaskStatus = 'pending_spec' | 'pending_approval' | 'scheduled' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface TaskStep {
  id: string;
  tool: string;
  args: Record<string, any>;
  description: string;
}

export interface TaskSpec {
  title: string;
  description: string;
  steps: TaskStep[];
  schedule?: string; // cron expression
}

export interface Task {
  id: string;
  spec: TaskSpec;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
  logs: string[];
  result?: any;
}

export interface ToolResult {
  success: boolean;
  output: string;
  data?: any;
}

export interface ITool {
  name: string;
  description: string;
  execute(args: any): Promise<ToolResult>;
}
