import { useState } from 'react';
import type { IntentSchema } from '../types';

export interface ValidationResult {
  passed: boolean;
  errors: string[];
  capabilities: {
    initialize: boolean;
    toolsList: boolean;
    resourcesList: boolean;
  };
}

export interface GenerateStatus {
  currentStep: string;
  message: string;
  attempt?: number;
}

export function useGenerate() {
  const [status, setStatus] = useState<GenerateStatus>({ currentStep: '', message: '' });
  const [schema, setSchema] = useState<IntentSchema | null>(null);
  const [code, setCode] = useState<string>('');
  const [validation, setValidation] = useState<ValidationResult | null>(null);
  const [zipBase64, setZipBase64] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async (intent: string) => {
    setLoading(true);
    setError(null);
    setSchema(null);
    setCode('');
    setValidation(null);
    setZipBase64(null);
    setStatus({ currentStep: 'starting', message: 'Connecting...' });

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent }),
      });

      if (!response.ok || !response.body) {
        throw new Error(`Server error: ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data: ')) continue;
          const jsonStr = trimmed.slice(6);
          if (!jsonStr) continue;

          try {
            const event = JSON.parse(jsonStr);
            switch (event.type) {
              case 'status':
                setStatus({
                  currentStep: event.step,
                  message: event.message,
                  attempt: event.step === 'correcting' ? event.attempt : undefined,
                });
                break;
              case 'schema':
                setSchema(event.data);
                break;
              case 'code':
                setCode(event.data);
                break;
              case 'validation':
                setValidation(event.data);
                break;
              case 'download_ready':
                setZipBase64(event.data.zipBase64);
                break;
              case 'error':
                setError(event.message);
                break;
            }
          } catch {
            // malformed JSON line — skip
          }
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return { generate, status, schema, code, validation, zipBase64, loading, error };
}
