export const logger = {
  info: (msg: string, data?: any) => console.log(`[${new Date().toISOString()}] INFO: ${msg}`, data || ''),
  error: (msg: string, data?: any) => console.error(`[${new Date().toISOString()}] ERROR: ${msg}`, data || ''),
  step: (step: string, msg: string) => console.log(`[${new Date().toISOString()}] [${step.toUpperCase()}] ${msg}`)
};
