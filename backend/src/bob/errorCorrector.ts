export async function correctErrors(brokenCode: string, errors: string[]): Promise<string> {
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
      max_tokens: 4000,
      messages: [
        {
          role: 'system',
          content: `You are an expert TypeScript developer.
You will be given TypeScript code that has errors, and the exact error messages.
Fix ALL the errors and return ONLY the corrected TypeScript code.
No markdown fences, no explanation — just the raw fixed TypeScript code.`
        },
        {
          role: 'user',
          content: `Code with errors:\n${brokenCode}\n\nErrors:\n${errors.join('\n')}`
        }
      ]
    }),
    signal: AbortSignal.timeout(60000)
  });

  const data = await response.json() as any;
  return data.choices[0].message.content.replace(/```typescript|```ts|```/g, '').trim();
}
