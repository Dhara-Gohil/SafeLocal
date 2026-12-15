import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Menu,
  X,
  Compass,
  Sparkles,
  ShieldCheck,
  UserCheck,
  LayoutDashboard,
  Bell,
  User,
  LogOut,
  ChevronDown,
  Moon,
  Sun,
} from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { useTheme } from '../app/ThemeContext';
import type { UserRole } from '../types/domain';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

export function Navbar() {
  const { user, notifications, markNotificationRead, switchPortal, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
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
    `px-3 py-2 rounded-lg text-label-lg transition-colors ${isActive ? 'bg-primary-tint text-primary' : 'text-on-surface-variant hover:text-primary hover:bg-surface-low'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-surface-lowest/95 backdrop-blur border-b border-outline-variant shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 text-primary font-headline text-title-lg">
            <span className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center font-bold shadow-xs">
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

        <div className="flex items-center gap-2.5">
          {user && (
            <div className="hidden sm:flex items-center bg-surface-low rounded-full p-1 border border-outline-variant">
              {(['traveller', 'host', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handlePortalChange(role)}
                  className={`px-3 py-1 rounded-full text-label-sm capitalize transition-all ${user.activePortal === role
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                >
                  {role}
                </button>
              ))}
            </div>
          )}

          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Notifications" className="relative">
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-sos text-on-sos text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-2">
                <div className="flex items-center justify-between px-2 py-1.5 border-b border-outline-variant mb-1">
                  <span className="font-title text-title-md text-primary">Notifications</span>
                  <Badge variant={unreadCount > 0 ? 'destructive' : 'neutral'}>{unreadCount} unread</Badge>
                </div>
                {notifications.length === 0 ? (
                  <p className="text-body-md text-on-surface-variant px-2 py-3">No notifications yet.</p>
                ) : (
                  <div className="max-h-64 overflow-y-auto flex flex-col gap-1">
                    {notifications.slice(0, 6).map((n) => (
                      <DropdownMenuItem
                        key={n.id}
                        onClick={() => void markNotificationRead(n.id)}
                        className={`flex-col items-start gap-0.5 ${n.read ? 'opacity-75' : 'bg-primary-tint/40'
                          }`}
                      >
                        <span className="font-semibold text-label-md text-primary">{n.title}</span>
                        <span className="text-label-sm text-on-surface-variant">{n.message}</span>
                      </DropdownMenuItem>
                    ))}
                  </div>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Button asChild variant="destructive" size="default">
            <Link to="/sos-demo">
              <ShieldAlert className="w-4 h-4" />
              <span>SOS Demo</span>
            </Link>
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="hidden md:inline-flex">
                  <User className="w-4 h-4" />
                  <span>{user.name.split(' ')[0]}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <User className="w-4 h-4" /> My Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    void signOut();
                    navigate('/login');
                  }}
                  className="text-sos"
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild className="hidden md:inline-flex">
              <Link to="/login">Sign in</Link>
            </Button>
          )}

          <Button
            variant="outline"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-outline-variant bg-surface-lowest px-4 py-3 flex flex-col gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {user && (
            <div className="flex items-center gap-2 pb-2 border-b border-outline-variant">
              {(['traveller', 'host', 'admin'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handlePortalChange(role)}
                  className={`flex-1 py-1.5 rounded-md text-label-sm capitalize ${user.activePortal === role ? 'bg-primary text-on-primary' : 'bg-surface-low text-on-surface'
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
          <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>

          {user && (
            <Link to="/profile" onClick={() => setMobileOpen(false)} className="py-2 text-body-md">My Profile</Link>
          )}
          <Link to="/login" onClick={() => setMobileOpen(false)} className="py-2 text-body-md text-primary font-semibold">Login / Role Path</Link>
        </div>
      )}
    </header>
  );
}
