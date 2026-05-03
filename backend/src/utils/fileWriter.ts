import archiver from 'archiver';
import { PassThrough } from 'stream';
import { IntentSchema } from '../bob/intentAnalyzer';

export async function buildZip(code: string, schema: IntentSchema): Promise<string> {
  return new Promise((resolve, reject) => {
    const passThrough = new PassThrough();
    const chunks: Buffer[] = [];
    passThrough.on('data', (chunk) => chunks.push(chunk));
    passThrough.on('end', () => resolve(Buffer.concat(chunks).toString('base64')));
    passThrough.on('error', reject);

    const archive = archiver('zip');
    archive.pipe(passThrough);

    archive.append(code, { name: 'server.ts' });
    archive.append(generateReadme(schema), { name: 'README.md' });
    archive.append(generateDockerCompose(schema), { name: 'docker-compose.yml' });
    archive.append(generateEnvExample(schema), { name: '.env.example' });
    archive.append(JSON.stringify({
      name: schema.serverName,
      version: '1.0.0',
      dependencies: { '@modelcontextprotocol/sdk': '^1.0.0' },
      devDependencies: { 'typescript': '^5.0.0', '@types/node': '^20.0.0' }
    }, null, 2), { name: 'package.json' });

    archive.finalize();
  });
}

function generateReadme(schema: IntentSchema): string {
  return `# ${schema.serverName}\n\n${schema.description}\n\n## Tools\n${schema.tools.map(t => `- **${t.name}**: ${t.description}`).join('\n')}\n\n## Setup\n1. Copy .env.example to .env and fill in values\n2. npm install\n3. npx ts-node server.ts\n`;
}

function generateDockerCompose(schema: IntentSchema): string {
  return `version: '3.8'\nservices:\n  mcp-server:\n    build: .\n    environment:\n${schema.requiredEnvVars.map(v => `      - ${v}=\${${v}}`).join('\n')}\n`;
}

function generateEnvExample(schema: IntentSchema): string {
  return schema.requiredEnvVars.map(v => `${v}=your_value_here`).join('\n');
}
