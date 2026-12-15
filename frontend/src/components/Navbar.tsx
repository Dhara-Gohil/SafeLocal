import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShieldAlert, Menu, X, Compass, Sparkles, ShieldCheck, UserCheck, LayoutDashboard, Bell, User } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import type { UserRole } from '../types/domain';

export function Navbar() {
  const { user, notifications, markNotificationRead, switchPortal, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const navigate = useNavigate();
  const unreadCount = notifications.filter((n) => !n.read).length;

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

          {user && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-low"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-sos text-on-sos text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-surface-lowest border border-outline-variant rounded-xl shadow-lg p-3 z-50 flex flex-col gap-2">
                  <div className="flex items-center justify-between border-b border-outline-variant pb-2">
                    <span className="font-title text-title-md text-primary">Notifications</span>
                    <span className="text-label-sm text-on-surface-variant">{unreadCount} unread</span>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-body-md text-on-surface-variant py-2">No notifications yet.</p>
                  ) : (
                    <div className="max-h-64 overflow-y-auto flex flex-col gap-2">
                      {notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => void markNotificationRead(n.id)}
                          className={`text-left p-2 rounded-lg border text-body-md ${
                            n.read
                              ? 'border-outline-variant/50 bg-surface'
                              : 'border-primary/40 bg-primary-tint/40'
                          }`}
                        >
                          <div className="font-semibold text-label-md text-primary">{n.title}</div>
                          <div className="text-label-sm text-on-surface-variant">{n.message}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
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
            <>
              <Link
                to="/profile"
                aria-label="Profile"
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-outline-variant text-label-md text-on-surface hover:bg-surface-low"
              >
                <User className="w-4 h-4" />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  void signOut();
                  navigate('/login');
                }}
                className="hidden md:inline-flex px-3 py-2 rounded-lg border border-outline-variant text-label-md text-on-surface hover:bg-surface-low"
              >
                Sign out
              </button>
            </>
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
