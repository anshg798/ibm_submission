import { useGenerate } from './hooks/useGenerate';
import { IntentInput } from './components/IntentInput';
import { PipelineStatus } from './components/PipelineStatus';
import { ValidationPanel } from './components/ValidationPanel';
import { CodePreview } from './components/CodePreview';
import { OutputDownload } from './components/OutputDownload';

export default function App() {
  const { generate, status, code, validation, zipBase64, loading, error } = useGenerate();

  const hasStarted = loading || !!code || !!validation || !!zipBase64 || !!error;

  return (
    <div className="min-h-screen text-white" style={{ backgroundColor: '#0f1117' }}>
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: '#2C6AFE' }}>
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-none">MCPForge</h1>
            <p className="text-xs text-gray-400 leading-none mt-0.5">Natural Language → Production MCP Server</p>
          </div>
        </div>
      </header>

      {/* Main layout */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex gap-8 items-start">
          {/* Left: 40% */}
          <div className="w-2/5 flex-shrink-0">
            <IntentInput onSubmit={generate} loading={loading} />
          </div>

          {/* Right: 60% */}
          <div className="flex-1 flex flex-col gap-4">
            {hasStarted && (
              <PipelineStatus
                currentStep={status.currentStep}
                message={status.message}
                attempt={status.attempt}
              />
            )}

            {error && (
              <div className="rounded-xl p-4 border border-red-800 bg-red-950/50 text-red-300 text-sm">
                <span className="font-semibold">Error: </span>{error}
              </div>
            )}

            {code && <CodePreview code={code} />}

            {validation && <ValidationPanel result={validation} />}

            {zipBase64 && <OutputDownload zipBase64={zipBase64} />}
          </div>
        </div>
      </main>
    </div>
  );
}
