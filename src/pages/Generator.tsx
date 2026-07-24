import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import PromptBar from '../components/PromptBar';
import CodeEditor from '../components/Editor';
import Preview, { type Viewport, type PreviewTheme } from '../components/Preview';
import ChatPanel from '../components/ChatPanel';
import { useStore, DEFAULT_CODE } from '../store/useStore';
import { streamGenerate, generateApi } from '../lib/api';

export default function Generator() {
  const navigate = useNavigate();
  const {
    currentCode,
    setCode,
    isGenerating,
    setGenerating,
    fetchPromptHistory,
    saveComponent,
    sessionId,
    setChatHistory,
    clearChatHistory,
  } = useStore();

  const [streamText, setStreamText] = useState('');
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>('dark');
  const [saveName, setSaveName] = useState('');
  const [showSaveModal, setShowSaveModal] = useState(false);

  useEffect(() => {
    if (!currentCode) {
      setCode(DEFAULT_CODE);
    }
    fetchPromptHistory();
    generateApi.getChatSession(sessionId).then(({ data }) => {
      if (data.messages.length) setChatHistory(data.messages);
    }).catch(() => {});
  }, []);

  const handleGenerate = async (prompt: string) => {
    setGenerating(true);
    setStreamText('');
    clearChatHistory();

    try {
      let accumulated = '';
      const code = await streamGenerate('/', { prompt }, (chunk) => {
        accumulated += chunk;
        setStreamText(accumulated);
        setCode(accumulated);
      });

      setCode(code);
      toast.success('Component generated!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setGenerating(false);
      setStreamText('');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      toast.success('Copied!');
    } catch {
      toast.error('Failed to copy');
    }
  };

  const handleDownload = () => {
    const blob = new Blob([currentCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Component.tsx';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded!');
  };

  const handleSave = async () => {
    if (!saveName.trim() || !currentCode) return;
    try {
      await saveComponent(saveName.trim(), currentCode, ['generated']);
      toast.success('Saved to Library!');
      setShowSaveModal(false);
      setSaveName('');
    } catch {
      toast.error('Failed to save');
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-dark">
      <Navbar />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-semibold text-white">Component Generator</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setShowSaveModal(true)}
              disabled={!currentCode}
              className="rounded-lg border border-dark-border px-4 py-2 text-sm text-gray-300 transition-all hover:border-accent hover:text-white disabled:opacity-50"
            >
              Save to Library
            </button>
            <button
              onClick={() => navigate('/library')}
              className="rounded-lg border border-dark-border px-4 py-2 text-sm text-gray-300 transition-all hover:border-accent hover:text-white"
            >
              View Library
            </button>
          </div>
        </div>

        <PromptBar
          onGenerate={handleGenerate}
          isGenerating={isGenerating}
          streamText={streamText}
        />

        <div className="grid min-h-[500px] flex-1 grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="min-h-[400px] lg:min-h-[500px]">
            <CodeEditor
              code={currentCode}
              onChange={setCode}
              onCopy={handleCopy}
              onDownload={handleDownload}
            />
          </div>
          <div className="min-h-[400px] lg:min-h-[500px]">
            <Preview
              code={currentCode}
              viewport={viewport}
              previewTheme={previewTheme}
              onViewportChange={setViewport}
              onThemeChange={setPreviewTheme}
            />
          </div>
        </div>

        <ChatPanel onCodeUpdate={setCode} />
      </div>

      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-dark-border bg-dark-card p-6">
            <h2 className="text-lg font-semibold text-white">Save Component</h2>
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              placeholder="Component name"
              className="mt-4 w-full rounded-lg border border-dark-border bg-dark px-4 py-3 text-white outline-none focus:border-accent"
              autoFocus
            />
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setShowSaveModal(false)}
                className="flex-1 rounded-lg border border-dark-border py-2 text-sm text-gray-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!saveName.trim()}
                className="flex-1 rounded-lg bg-accent py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
