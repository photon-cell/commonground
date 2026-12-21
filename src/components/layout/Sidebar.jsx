import { NavLink, Link } from 'react-router';
import { X, LogIn, LogOut } from 'lucide-react';
import { NAV_ITEMS } from '../../data/navigation';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { user, profile, signOut } = useAuth();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`glass fixed inset-y-0 left-0 z-50 flex w-64 flex-col p-4 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-6 flex items-center justify-between px-2">
          <div>
            <span className="text-lg font-bold bg-gradient-to-r from-brand-purple to-brand-cyan bg-clip-text text-transparent">
              CommonGround
            </span>
            <p className="text-[11px] text-[var(--text-muted)]">Small actions. Stronger communities.</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 hover:bg-black/5 dark:hover:bg-white/10 lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-brand-purple/20 to-brand-cyan/10 text-brand-purple dark:text-brand-cyan-bright border border-brand-purple/30'
                    : 'text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/5 hover:text-[var(--text-primary)]'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 rounded-xl border border-[var(--border-subtle)] p-3 text-xs space-y-2">
          {user ? (
            <>
              <div className="truncate font-medium text-[var(--text-primary)]">
                {profile?.full_name || user.email}
              </div>
              <div className="text-[var(--text-muted)] capitalize">{profile?.role || 'member'}</div>
              <button
                onClick={() => signOut()}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={onClose}
              className="flex items-center gap-2 font-medium text-brand-purple hover:underline"
            >
              <LogIn className="h-3.5 w-3.5" />
              Sign In / Register
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}