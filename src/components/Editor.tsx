import Editor from '@monaco-editor/react';

interface EditorProps {
  code: string;
  onChange: (value: string) => void;
  onCopy: () => void;
  onDownload: () => void;
}

export default function CodeEditor({ code, onChange, onCopy, onDownload }: EditorProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-dark-border bg-dark-card">
      <div className="flex items-center justify-between border-b border-dark-border px-4 py-2">
        <span className="text-sm font-medium text-gray-300">Editor</span>
        <div className="flex gap-2">
          <button
            onClick={onCopy}
            className="rounded-md border border-dark-border px-3 py-1 text-xs text-gray-300 transition-all hover:border-accent hover:text-white"
          >
            Copy
          </button>
          <button
            onClick={onDownload}
            className="rounded-md border border-dark-border px-3 py-1 text-xs text-gray-300 transition-all hover:border-accent hover:text-white"
          >
            Download .tsx
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage="typescript"
          theme="vs-dark"
          value={code}
          onChange={(value) => onChange(value || '')}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            tabSize: 2,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}
