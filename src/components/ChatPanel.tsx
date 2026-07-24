import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { streamGenerate } from '../lib/api';

interface ChatPanelProps {
  onCodeUpdate: (code: string) => void;
}

export default function ChatPanel({ onCodeUpdate }: ChatPanelProps) {
  const [input, setInput] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [streamText, setStreamText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const {
    chatHistory,
    addChatMessage,
    currentCode,
    sessionId,
  } = useStore();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, streamText]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isRefining || !currentCode) return;

    const message = input.trim();
    const updatedHistory = [...chatHistory, { role: 'user' as const, message }];
    setInput('');
    addChatMessage({ role: 'user', message });
    setIsRefining(true);
    setStreamText('');

    try {
      let accumulated = '';
      const updatedCode = await streamGenerate(
        '/refine',
        {
          code: currentCode,
          chatHistory: updatedHistory,
          message,
          sessionId,
        },
        (chunk) => {
          accumulated += chunk;
          setStreamText(accumulated);
        }
      );

      onCodeUpdate(updatedCode);
      addChatMessage({ role: 'ai', message: 'Component updated based on your request.' });
    } catch (err) {
      addChatMessage({
        role: 'ai',
        message: err instanceof Error ? err.message : 'Failed to refine component',
      });
    } finally {
      setIsRefining(false);
      setStreamText('');
    }
  };

  return (
    <div className="rounded-xl border border-dark-border bg-dark-card">
      <div className="border-b border-dark-border px-4 py-3">
        <h3 className="text-sm font-medium text-gray-300">Refinement Chat</h3>
        <p className="text-xs text-dark-muted">Ask AI to tweak your component</p>
      </div>

      <div className="max-h-64 overflow-y-auto p-4">
        {chatHistory.length === 0 && !isRefining && (
          <p className="text-center text-sm text-dark-muted">
            No messages yet. Refine your component below.
          </p>
        )}

        {chatHistory.map((msg, i) => (
          <div
            key={i}
            className={`mb-3 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                msg.role === 'user'
                  ? 'bg-accent text-white'
                  : 'border border-dark-border bg-dark text-gray-300'
              }`}
            >
              {msg.message}
            </div>
          </div>
        ))}

        {isRefining && streamText && (
          <div className="mb-3 flex justify-start">
            <div className="max-w-[80%] rounded-lg border border-dark-border bg-dark px-3 py-2 text-sm text-gray-400">
              <span className="generating-text text-accent">Updating...</span>
              <pre className="mt-1 max-h-20 overflow-auto text-xs">{streamText.slice(-200)}</pre>
            </div>
          </div>
        )}

        {isRefining && !streamText && (
          <div className="flex justify-center py-2">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-accent border-t-transparent" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-dark-border p-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Refine your component..."
            disabled={isRefining || !currentCode}
            className="flex-1 rounded-lg border border-dark-border bg-dark px-4 py-2 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:border-accent disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isRefining || !input.trim() || !currentCode}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
