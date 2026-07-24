import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import Navbar from '../components/Navbar';

const features = [
  {
    title: 'Prompt to Code',
    description:
      'Describe any UI component in plain English and get production-ready React + Tailwind code in seconds.',
    icon: '✨',
  },
  {
    title: 'Live Preview',
    description:
      'See your component render instantly in a sandboxed preview with mobile, tablet, and desktop viewports.',
    icon: '👁',
  },
  {
    title: 'Save & Export',
    description:
      'Save components to your library, refine with AI chat, copy code, or download as .tsx files.',
    icon: '💾',
  },
];

export default function Landing() {
  const { user } = useStore();
  const navigate = useNavigate();

  const handleTryNow = () => {
    navigate(user ? '/generator' : '/login');
  };

  return (
    <div className="min-h-screen bg-dark">
      <Navbar />

      <section className="relative overflow-hidden px-4 py-24 sm:px-6 lg:py-32">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent/20 via-transparent to-transparent" />

        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Describe it.{' '}
            <span className="bg-gradient-to-r from-accent to-accent-cyan bg-clip-text text-transparent">
              See it.
            </span>{' '}
            Ship it.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-400">
            ComponentCraft AI turns your ideas into beautiful React components with Tailwind CSS.
            Generate, preview, refine, and save — all in one workspace.
          </p>
          <button
            onClick={handleTryNow}
            className="mt-10 rounded-xl bg-accent px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-blue-600 hover:shadow-accent/40"
          >
            Try it now
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-dark-border bg-dark-card p-6 transition-all hover:border-accent/50 hover:shadow-lg hover:shadow-accent/5"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-2xl transition-colors group-hover:bg-accent/20">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-white">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-dark-border py-8 text-center text-sm text-dark-muted">
        <p>
          Built with React, Tailwind & Groq AI ·{' '}
          <Link to="/signup" className="text-accent hover:underline">
            Get started free
          </Link>
        </p>
      </footer>
    </div>
  );
}
