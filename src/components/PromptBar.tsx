import { useState } from 'react';
import { useStore } from '../store/useStore';
import { promptsApi } from '../lib/api';

const EXAMPLE_PROMPTS = [
  'Pricing card',
  'Login form',
  'Dashboard stats widget',
  'Navbar with mobile menu',
];

interface PromptBarProps {
  onGenerate: (prompt: string) => void;
  isGenerating: boolean;
  streamText: string;
}

export default function PromptBar({ onGenerate, isGenerating, streamText }: PromptBarProps) {
  const [prompt, setPrompt] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const { promptHistory, setPromptHistory } = useStore();

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    const trimmed = prompt.trim();

    try {
      const { data } = await promptsApi.add(trimmed);
      setPromptHistory(data.prompts);
    } catch {
      // non-blocking
    }

    onGenerate(trimmed);
  };

  const selectPrompt = (p: string) => {
    setPrompt(p);
    setShowHistory(false);
  };

  return (
    <div className="rounded-xl border border-dark-border bg-dark-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe the React component you want to build..."
          rows={2}
          disabled={isGenerating}
          className="flex-1 resize-none rounded-lg border border-dark-border bg-dark px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:border-accent disabled:opacity-50"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate();
          }}
        />
        <div className="flex flex-col gap-2 sm:w-40">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="flex h-full min-h-[44px] items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Generating...
              </>
            ) : (
              'Generate'
            )}
          </button>
          <div className="relative">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full rounded-lg border border-dark-border px-3 py-2 text-xs text-gray-400 transition-all hover:border-accent hover:text-white"
            >
              Prompt History ▾
            </button>
            {showHistory && promptHistory.length > 0 && (
              <div className="absolute right-0 top-full z-20 mt-1 max-h-48 w-full min-w-[240px] overflow-y-auto rounded-lg border border-dark-border bg-dark-card shadow-xl sm:w-72">
                {promptHistory.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => selectPrompt(p)}
                    className="block w-full truncate px-3 py-2 text-left text-xs text-gray-300 transition-colors hover:bg-dark-border hover:text-white"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {isGenerating && streamText && (
        <div className="mt-3 rounded-lg border border-dark-border bg-dark p-3">
          <p className="generating-text text-xs text-accent">Generating...</p>
          <pre className="mt-1 max-h-24 overflow-auto text-xs text-gray-400">{streamText}</pre>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {EXAMPLE_PROMPTS.map((example) => (
          <button
            key={example}
            onClick={() => selectPrompt(example)}
            disabled={isGenerating}
            className="rounded-full border border-dark-border px-3 py-1 text-xs text-gray-400 transition-all hover:border-accent hover:text-accent disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
