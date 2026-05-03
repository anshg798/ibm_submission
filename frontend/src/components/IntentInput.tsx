import { useState } from 'react';

interface Props {
  onSubmit: (intent: string) => void;
  loading: boolean;
}

const EXAMPLES = [
  "Create an MCP server that watches a GitHub repo for new issues labeled 'bug', scores their severity using AI, and posts a prioritized daily digest to a Slack channel.",
  "Build an MCP server that exposes a PostgreSQL database as a read-only resource with natural language querying.",
  "Create an MCP server that monitors CI/CD pipeline failures, identifies the likely breaking commit using git blame, and creates a Jira ticket with full context.",
];

export function IntentInput({ onSubmit, loading }: Props) {
  const [value, setValue] = useState('');

  const handleSubmit = () => {
    if (value.trim() && !loading) onSubmit(value.trim());
  };

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="block text-sm font-medium text-gray-400 mb-2">
          Describe your MCP server
        </label>
        <textarea
          className="w-full h-40 rounded-lg px-4 py-3 text-white text-sm resize-none outline-none border border-transparent focus:border-[#2C6AFE] transition-colors"
          style={{ backgroundColor: '#1a1d27' }}
          placeholder="Describe your MCP server in plain English..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={loading}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit();
          }}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={loading || !value.trim()}
        className="w-full py-3 rounded-lg font-semibold text-white transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ backgroundColor: '#2C6AFE' }}
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Generating...
          </>
        ) : (
          'Generate MCP Server'
        )}
      </button>

      <div>
        <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Examples</p>
        <div className="flex flex-col gap-2">
          {EXAMPLES.map((example, i) => (
            <button
              key={i}
              onClick={() => setValue(example)}
              disabled={loading}
              className="text-left text-xs text-gray-400 hover:text-gray-200 rounded-lg px-3 py-2 border border-gray-700 hover:border-gray-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ backgroundColor: '#1a1d27' }}
            >
              {example}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
