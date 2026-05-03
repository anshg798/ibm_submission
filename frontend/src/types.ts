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
