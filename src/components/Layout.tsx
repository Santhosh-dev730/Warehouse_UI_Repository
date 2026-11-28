import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  if (!user) {
    return <>{children}</>;
  }

  const navLinks = [
    { to: '/', label: 'Warehouse Map', show: true },
    { to: '/shuttle', label: 'Shuttle Status', show: true },
    {
      to: '/auditor',
      label: 'Auditor Dashboard',
      show: user.role === 'auditor' || user.role === 'admin',
    },
    {
      to: '/users',
      label: 'User Management',
      show: user.role === 'admin',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Mobile Top Bar */}
      <header className="md:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-bold text-base tracking-tight">
          Warehouse Management
        </Link>
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 rounded-md bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
          aria-label="Toggle Menu"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <circle cx="12" cy="5" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="12" cy="19" r="2" />
          </svg>
        </button>
      </header>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-slate-900 text-white px-4 pb-4 space-y-2 border-t border-slate-800 pt-2">
          {navLinks.map((item) => {
            if (!item.show) return null;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={`block px-3 py-2 rounded-md text-sm font-medium ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <span className="text-sm text-slate-300">
              {user.username} ({user.role})
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm rounded-md bg-slate-700 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar (fixed height, no scroll) */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:h-screen md:sticky md:top-0 bg-slate-900 text-white shrink-0 overflow-hidden">
        <div className="px-5 py-5 border-b border-slate-800">
          <Link to="/" className="font-bold text-lg tracking-tight block">
            Warehouse Management
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navLinks.map((item) => {
            if (!item.show) return null;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-200 truncate">
              {user.username}
            </span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-slate-700 text-slate-100 uppercase">
              {user.role}
            </span>
          </div>
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 text-sm rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
