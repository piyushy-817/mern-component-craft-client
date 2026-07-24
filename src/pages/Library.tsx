import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';
import { useStore } from '../store/useStore';

function ComponentThumbnail({ code }: { code: string }) {
  const preview = code.slice(0, 120).replace(/\s+/g, ' ');
  return (
    <div className="flex h-32 items-center justify-center rounded-lg border border-dark-border bg-[#111] p-3">
      <div className="text-center">
        <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-accent">
          {'</>'}
        </div>
        <p className="line-clamp-2 text-xs text-gray-500">{preview || 'Empty component'}</p>
      </div>
    </div>
  );
}

export default function Library() {
  const navigate = useNavigate();
  const { savedComponents, fetchLibrary, loadComponent, deleteComponent } = useStore();

  useEffect(() => {
    fetchLibrary().catch(() => toast.error('Failed to load library'));
  }, [fetchLibrary]);

  const handleLoad = (component: (typeof savedComponents)[0]) => {
    loadComponent(component);
    toast.success('Loaded in editor');
    navigate('/generator');
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      await deleteComponent(id);
      toast.success('Component deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="min-h-screen bg-dark">
      <Navbar />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Component Library</h1>
            <p className="mt-1 text-sm text-gray-400">Your saved components</p>
          </div>
          <button
            onClick={() => navigate('/generator')}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-600"
          >
            Back to Generator
          </button>
        </div>

        {savedComponents.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-dark-border py-24">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-dark-card text-3xl">
              📦
            </div>
            <h2 className="text-lg font-semibold text-white">No components saved yet</h2>
            <p className="mt-2 text-sm text-gray-400">
              Generate a component and save it to your library
            </p>
            <button
              onClick={() => navigate('/generator')}
              className="mt-6 rounded-lg bg-accent px-6 py-2 text-sm font-medium text-white hover:bg-blue-600"
            >
              Go to Generator
            </button>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {savedComponents.map((component) => (
              <div
                key={component.id}
                className="rounded-2xl border border-dark-border bg-dark-card p-4 transition-all hover:border-accent/30"
              >
                <ComponentThumbnail code={component.code} />
                <h3 className="mt-4 font-semibold text-white">{component.name}</h3>
                {component.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {component.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-accent/10 px-2 py-0.5 text-xs text-accent"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <p className="mt-2 text-xs text-dark-muted">
                  {new Date(component.createdAt).toLocaleDateString()}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => handleLoad(component)}
                    className="flex-1 rounded-lg bg-accent py-2 text-xs font-medium text-white hover:bg-blue-600"
                  >
                    Load in Editor
                  </button>
                  <button
                    onClick={() => handleDelete(component.id, component.name)}
                    className="rounded-lg border border-red-500/30 px-3 py-2 text-xs text-red-400 transition-all hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
