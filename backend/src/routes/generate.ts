import { Router, Request, Response } from 'express';
import { analyzeIntent } from '../bob/intentAnalyzer';
import { generateCode } from '../bob/codeGenerator';
import { correctErrors } from '../bob/errorCorrector';
import { runValidation } from '../validator/runner';
import { buildZip } from '../utils/fileWriter';
import { logger } from '../utils/logger';

export const generateRoute = Router();

generateRoute.post('/', async (req: Request, res: Response) => {
  const { intent } = req.body;

  if (!intent || typeof intent !== 'string') {
    res.status(400).json({ error: 'intent is required' });
    return;
  }

  // Set up SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const send = (data: object) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  try {
    // Step 1: Analyze Intent
    send({ type: 'status', step: 'analyzing', message: 'Analyzing your intent...' });
    logger.step('analyze', 'Starting intent analysis');
    const schema = await analyzeIntent(intent);
    send({ type: 'schema', data: schema });
    send({ type: 'status', step: 'generating', message: 'Generating MCP server code...' });

    // Step 2: Generate Code
    logger.step('generate', 'Starting code generation');
    let code = await generateCode(schema);
    send({ type: 'code', data: code });
    send({ type: 'status', step: 'validating', message: 'Validating generated code...' });

    // Step 3: Validate
    logger.step('validate', 'Running validation');
    let validationResult = await runValidation(code);

    // Step 4: Self-correction loop (max 3 attempts)
    let attempt = 1;
    while (!validationResult.passed && attempt <= 3) {
      logger.step('correct', `Correction attempt ${attempt}/3`);
      send({ type: 'status', step: 'correcting', message: `Self-correcting... (attempt ${attempt}/3)` });
      code = await correctErrors(code, validationResult.errors);
      send({ type: 'code', data: code });
      validationResult = await runValidation(code);
      attempt++;
    }

    send({ type: 'validation', data: validationResult });

    // Step 5: Package output
    send({ type: 'status', step: 'packaging', message: 'Packaging your server...' });
    const zipBase64 = await buildZip(code, schema);
    send({ type: 'download_ready', data: { zipBase64 } });
    send({ type: 'status', step: 'done', message: 'Your MCP server is ready!' });

  } catch (err: any) {
    logger.error('Pipeline failed', err);
    send({ type: 'error', message: err.message || 'Something went wrong' });
  } finally {
    res.end();
  }
});
