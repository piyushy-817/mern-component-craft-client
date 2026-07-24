import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { authApi } from '../lib/api';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, setUser } = useStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authApi.logout();
      setUser(null);
      toast.success('Logged out');
      navigate('/');
    } catch {
      toast.error('Logout failed');
    }
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-dark-border bg-dark/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 transition-opacity hover:opacity-80">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-accent-cyan">
            <span className="text-sm font-bold text-white">CC</span>
          </div>
          <span className="text-lg font-semibold text-white">
            ComponentCraft <span className="text-accent">AI</span>
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                to="/generator"
                className="text-sm text-gray-300 transition-colors hover:text-white"
              >
                Generator
              </Link>
              <Link
                to="/library"
                className="text-sm text-gray-300 transition-colors hover:text-white"
              >
                Library
              </Link>
              <span className="hidden text-sm text-dark-muted sm:inline">{user.email}</span>
              <button
                onClick={handleLogout}
                className="rounded-lg border border-dark-border px-3 py-1.5 text-sm text-gray-300 transition-all hover:border-accent hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm text-gray-300 transition-colors hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-600"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
