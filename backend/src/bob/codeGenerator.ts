import { IntentSchema } from './intentAnalyzer';
import fs from 'fs';
import path from 'path';

export async function generateCode(schema: IntentSchema): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not set');

  const template = fs.readFileSync(
    path.join(__dirname, '../../templates/baseMcpServer.template.ts'),
    'utf-8'
  );

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 4000,
      messages: [
        {
          role: 'system',
          content: `You are an expert TypeScript developer specializing in MCP (Model Context Protocol) servers.
You will be given a schema describing what an MCP server should do, and a base template to extend.
Respond with ONLY the complete TypeScript source code — no markdown fences, no explanation, just raw TypeScript.
Requirements:
- Use @modelcontextprotocol/sdk
- Import Server from "@modelcontextprotocol/sdk/server/index.js"
- Import StdioServerTransport from "@modelcontextprotocol/sdk/server/stdio.js"
- Implement every tool and resource listed in the schema
- Include proper error handling in every handler
- Add JSDoc comments on every function
- Read all required env vars from process.env at the top with clear error messages if missing
- End with: const transport = new StdioServerTransport(); await server.connect(transport);
- The code must compile with TypeScript strict mode`
        },
        {
          role: 'user',
          content: `Base template:\n${template}\n\nSchema to implement:\n${JSON.stringify(schema, null, 2)}`
        }
      ]
    }),
    signal: AbortSignal.timeout(60000)
  });

  const data = await response.json() as any;
  return data.choices[0].message.content.replace(/```typescript|```ts|```/g, '').trim();
}
