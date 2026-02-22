import { ITool, ToolResult } from '../types/task.js';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export class GitHubPlugin implements ITool {
  name = 'git';
  description = 'GitHub CLI and Git operations';

  async execute(args: { command: string }): Promise<ToolResult> {
    try {
      // Basic security: only allow git commands
      if (!args.command.startsWith('git ')) {
         return { success: false, output: 'Invalid command: only git commands are allowed' };
      }

      const { stdout, stderr } = await execAsync(args.command);
      return { success: true, output: stdout || stderr };
    } catch (error: any) {
      return { success: false, output: error.message };
    }
  }
}
