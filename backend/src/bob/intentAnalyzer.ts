export interface IntentSchema {
  serverName: string;
  description: string;
  tools: Array<{
    name: string;
    description: string;
    inputSchema: object;
  }>;
  resources: Array<{
    name: string;
    uri: string;
    description: string;
  }>;
  requiredEnvVars: string[];
  estimatedComplexity: 'low' | 'medium' | 'high';
}

export async function analyzeIntent(intent: string): Promise<IntentSchema> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY not set');

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1000,
      messages: [
        {
          role: 'system',
          content: `You are an expert MCP (Model Context Protocol) server architect.
The user will describe in plain English what they want an MCP server to do.
You must respond with ONLY a valid JSON object — no markdown, no explanation, just the raw JSON.
The JSON must match this exact TypeScript interface:
{
  serverName: string,           // camelCase, e.g. "githubBugMonitor"
  description: string,          // one sentence
  tools: Array<{
    name: string,               // camelCase tool name
    description: string,        // what this tool does
    inputSchema: object         // JSON Schema object for tool inputs
  }>,
  resources: Array<{
    name: string,
    uri: string,                // e.g. "github://repos/{owner}/{repo}/issues"
    description: string
  }>,
  requiredEnvVars: string[],    // e.g. ["GITHUB_TOKEN", "SLACK_WEBHOOK_URL"]
  estimatedComplexity: "low" | "medium" | "high"
}`
        },
        { role: 'user', content: intent }
      ]
    }),
    signal: AbortSignal.timeout(60000)
  });

  const data = await response.json() as any;
  const text = data.choices[0].message.content.trim();
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean) as IntentSchema;
}
