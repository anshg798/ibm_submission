import { exec } from 'child_process';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { promisify } from 'util';
import { runTestHarness } from './testHarness';

const execAsync = promisify(exec);

export interface ValidationResult {
  passed: boolean;
  errors: string[];
  capabilities: {
    initialize: boolean;
    toolsList: boolean;
    resourcesList: boolean;
  };
}

export async function runValidation(code: string): Promise<ValidationResult> {
  const tmpDir = path.join('/tmp', `mcpforge-${uuidv4()}`);

  try {
    // Write files to temp dir
    fs.mkdirSync(tmpDir, { recursive: true });
    fs.writeFileSync(path.join(tmpDir, 'server.ts'), code);
    fs.writeFileSync(path.join(tmpDir, 'package.json'), JSON.stringify({
      name: 'mcpforge-generated',
      version: '1.0.0',
      dependencies: { '@modelcontextprotocol/sdk': '^1.0.0' },
      devDependencies: { 'typescript': '^5.0.0', '@types/node': '^20.0.0' }
    }, null, 2));
    fs.writeFileSync(path.join(tmpDir, 'tsconfig.json'), JSON.stringify({
      compilerOptions: {
        target: 'ES2020', module: 'commonjs', strict: true,
        esModuleInterop: true, skipLibCheck: true, outDir: './dist'
      },
      include: ['*.ts']
    }, null, 2));

    // Install and compile
    await execAsync('npm install --silent', { cwd: tmpDir, timeout: 60000 });
    const { stderr } = await execAsync('npx tsc --noEmit', { cwd: tmpDir, timeout: 30000 });

    if (stderr && stderr.trim()) {
      return { passed: false, errors: [stderr], capabilities: { initialize: false, toolsList: false, resourcesList: false } };
    }

    // Compile to JS
    await execAsync('npx tsc', { cwd: tmpDir, timeout: 30000 });

    // Spawn and test
    const serverProcess = spawn('node', [path.join(tmpDir, 'dist/server.js')], {
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { ...process.env }
    });

    await new Promise(resolve => setTimeout(resolve, 2000));

    const capabilities = await runTestHarness(serverProcess);
    serverProcess.kill();

    return { passed: capabilities.initialize && capabilities.toolsList, errors: [], capabilities };

  } catch (err: any) {
    return {
      passed: false,
      errors: [err.message || 'Validation failed'],
      capabilities: { initialize: false, toolsList: false, resourcesList: false }
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
