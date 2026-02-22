import { OpenAI } from 'openai';
import { TaskSpec } from '../types/task.js';
import dotenv from 'dotenv';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class LLMService {
  async generateTaskSpec(prompt: string): Promise<TaskSpec> {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a task architect. Convert natural language requests into a structured task spec.
          Use the available tools: "shell", "git", "curl", "npm".`,
        },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      tools: [
        {
          type: 'function',
          function: {
            name: 'create_task_spec',
            description: 'Creates a structured task specification from natural language',
            parameters: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                schedule: { type: 'string', description: 'Optional cron expression' },
                steps: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      tool: { type: 'string', enum: ['shell', 'git', 'curl', 'npm'] },
                      args: { type: 'object' },
                      description: { type: 'string' },
                    },
                    required: ['id', 'tool', 'args', 'description'],
                  },
                },
              },
              required: ['title', 'description', 'steps'],
            },
          },
        },
      ],
      tool_choice: { type: 'function', function: { name: 'create_task_spec' } },
    });

    const toolCall = response.choices[0].message.tool_calls?.[0];
    if (!toolCall) {
      throw new Error('Failed to generate task spec: No tool call returned');
    }

    return JSON.parse(toolCall.function.arguments) as TaskSpec;
  }
}

export const llmService = new LLMService();
