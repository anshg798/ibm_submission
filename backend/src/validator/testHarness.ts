import { ChildProcess } from 'child_process';

export async function runTestHarness(proc: ChildProcess): Promise<{ initialize: boolean; toolsList: boolean; resourcesList: boolean }> {
  const results = { initialize: false, toolsList: false, resourcesList: false };

  try {
    const sendRequest = (method: string, id: number, params = {}): Promise<any> => {
      return new Promise((resolve) => {
        const msg = JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n';
        let buffer = '';
        const handler = (data: Buffer) => {
          buffer += data.toString();
          try {
            const response = JSON.parse(buffer.trim());
            if (response.id === id) {
              proc.stdout?.removeListener('data', handler);
              resolve(response);
            }
          } catch {}
        };
        proc.stdout?.on('data', handler);
        proc.stdin?.write(msg);
        setTimeout(() => resolve(null), 5000);
      });
    };

    const initRes = await sendRequest('initialize', 1, {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'mcpforge-validator', version: '1.0.0' }
    });
    results.initialize = !!initRes?.result;

    const toolsRes = await sendRequest('tools/list', 2);
    results.toolsList = !!toolsRes?.result?.tools;

    const resourcesRes = await sendRequest('resources/list', 3);
    results.resourcesList = !!resourcesRes?.result?.resources;

  } catch {}

  return results;
}
