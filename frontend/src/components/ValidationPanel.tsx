interface ValidationResult {
  passed: boolean;
  errors: string[];
  capabilities: {
    initialize: boolean;
    toolsList: boolean;
    resourcesList: boolean;
  };
}

interface Props {
  result: ValidationResult | null;
}

function Check({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="text-green-400 font-bold">✓</span>
  ) : (
    <span className="text-red-400 font-bold">✗</span>
  );
}

export function ValidationPanel({ result }: Props) {
  if (!result) return null;

  return (
    <div className="rounded-xl p-4 border border-gray-800" style={{ backgroundColor: '#1a1d27' }}>
      <div className={`flex items-center gap-2 mb-4 font-semibold ${result.passed ? 'text-green-400' : 'text-red-400'}`}>
        {result.passed ? '✓ Validation Passed' : '✗ Validation Failed'}
      </div>

      <div className="flex flex-col gap-2 mb-3">
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <Check ok={result.capabilities.initialize} />
          MCP Initialize Handshake
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <Check ok={result.capabilities.toolsList} />
          Tools List Response
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-300">
          <Check ok={result.capabilities.resourcesList} />
          Resources List Response
        </div>
      </div>

      {result.errors.length > 0 && (
        <pre className="mt-3 p-3 rounded-lg bg-red-950 border border-red-800 text-red-300 text-xs overflow-auto max-h-40 whitespace-pre-wrap">
          {result.errors.join('\n')}
        </pre>
      )}
    </div>
  );
}
