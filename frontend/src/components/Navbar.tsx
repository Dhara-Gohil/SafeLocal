import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldAlert, Menu, X, Compass, Sparkles, ShieldCheck, UserCheck, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import type { UserRole } from '../types/domain';

export function Navbar() {
  const { user, switchPortal, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handlePortalChange = (portal: UserRole) => {
    switchPortal(portal);
    if (portal === 'traveller') navigate('/');
    if (portal === 'host') navigate('/host');
    if (portal === 'admin') navigate('/admin/verification');
    setMobileOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-md text-label-lg transition-colors ${
      isActive ? 'bg-primary-tint text-primary' : 'text-on-surface-variant hover:text-primary hover:bg-surface-low'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-surface-lowest/95 backdrop-blur border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2 text-primary font-headline text-title-lg">
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center font-bold">
              S
            </span>
            <span>SafeLocal</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
            {(!user || user.activePortal === 'traveller') && (
              <>
                <NavLink to="/" end className={navLinkClass}>
                  Home
                </NavLink>
                <NavLink to="/explore" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <Compass className="w-4 h-4" /> Explore
                  </span>
                </NavLink>
                <NavLink to="/planner" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> AI Planner
                  </span>
                </NavLink>
                <NavLink to="/contacts" className={navLinkClass}>
                  Contacts
                </NavLink>
              </>
            )}

            {user?.activePortal === 'host' && (
              <>
                <NavLink to="/host" end className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <LayoutDashboard className="w-4 h-4" /> Host Dashboard
                  </span>
                </NavLink>
                <NavLink to="/host/apply" className={navLinkClass}>
                  Verification Status
                </NavLink>
                <NavLink to="/host/experiences/new" className={navLinkClass}>
                  Create Experience
                </NavLink>
              </>
            )}

            {user?.activePortal === 'admin' && (
              <>
                <NavLink to="/admin/verification" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4" /> Host Verification
                  </span>
                </NavLink>
                <NavLink to="/admin/reports" className={navLinkClass}>
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Reports &amp; Moderation
                  </span>
                </NavLink>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden sm:flex items-center bg-surface-low rounded-full p-1 border border-outline-variant">
              {(['traveller', 'host', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handlePortalChange(role)}
                  className={`px-3 py-1 rounded-full text-label-sm capitalize transition-colors ${
                    user.activePortal === role
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          )}

          <Link
            to="/sos-demo"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sos text-on-sos text-label-md hover:opacity-90 transition-opacity"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>SOS Demo</span>
          </Link>

          {user ? (
            <button
              type="button"
              onClick={() => {
                signOut();
                navigate('/login');
              }}
              className="hidden md:inline-flex px-3 py-2 rounded-lg border border-outline-variant text-label-md text-on-surface hover:bg-surface-low"
            >
              Sign out
            </button>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex px-4 py-2 rounded-lg bg-primary text-on-primary text-label-md"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            className="md:hidden p-2 rounded-lg border border-outline-variant text-on-surface"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant bg-surface-lowest px-4 py-3 flex flex-col gap-2">
          {user && (
            <div className="flex items-center gap-2 pb-2 border-b border-outline-variant">
              {(['traveller', 'host', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handlePortalChange(role)}
                  className={`flex-1 py-1.5 rounded-md text-label-sm capitalize ${
                    user.activePortal === role ? 'bg-primary text-on-primary' : 'bg-surface-low text-on-surface'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          )}
          <Link to="/" onClick={() => setMobileOpen(false)} className="py-2 text-body-md">Home</Link>
          <Link to="/explore" onClick={() => setMobileOpen(false)} className="py-2 text-body-md">Explore Experiences</Link>
          <Link to="/planner" onClick={() => setMobileOpen(false)} className="py-2 text-body-md">AI Trip Planner</Link>
          <Link to="/contacts" onClick={() => setMobileOpen(false)} className="py-2 text-body-md">Emergency Contacts</Link>
          <Link to="/login" onClick={() => setMobileOpen(false)} className="py-2 text-body-md text-primary font-semibold">Login / Role Path</Link>
        </div>
      )}
    </header>
  );
}
