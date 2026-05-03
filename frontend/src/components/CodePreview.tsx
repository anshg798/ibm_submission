import { useEffect, useRef, useState } from 'react';
import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';

hljs.registerLanguage('typescript', typescript);

interface Props {
  code: string;
}

export function CodePreview({ code }: Props) {
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (ref.current && code) {
      ref.current.removeAttribute('data-highlighted');
      ref.current.textContent = code;
      hljs.highlightElement(ref.current);
    }
  }, [code]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!code) return null;

  return (
    <div className="rounded-xl border border-gray-800 overflow-hidden" style={{ backgroundColor: '#1a1d27' }}>
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800">
        <span className="text-xs text-gray-400 font-medium">server.ts</span>
        <button
          onClick={handleCopy}
          className="text-xs text-gray-400 hover:text-white px-2 py-1 rounded transition-colors"
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>
      <div className="overflow-auto max-h-[500px]">
        <pre className="m-0 p-4 text-sm leading-relaxed" style={{ backgroundColor: 'transparent' }}>
          <code ref={ref} className="language-typescript" />
        </pre>
      </div>
    </div>
  );
}
