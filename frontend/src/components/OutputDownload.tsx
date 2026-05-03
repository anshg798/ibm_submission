interface Props {
  zipBase64: string | null;
}

export function OutputDownload({ zipBase64 }: Props) {
  if (!zipBase64) return null;

  const handleDownload = () => {
    const binary = atob(zipBase64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mcpforge-server.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="rounded-xl p-4 border border-[#2C6AFE]/40 bg-[#2C6AFE]/10">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white font-semibold text-sm">Your MCP server is ready!</p>
          <p className="text-gray-400 text-xs mt-0.5">Includes server.ts, README.md, docker-compose.yml, .env.example</p>
        </div>
        <button
          onClick={handleDownload}
          className="px-5 py-2.5 rounded-lg font-semibold text-white text-sm flex items-center gap-2 transition-opacity hover:opacity-90"
          style={{ backgroundColor: '#2C6AFE' }}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download MCP Server
        </button>
      </div>
    </div>
  );
}
