import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../services/api';
import ShareKaroLogo from './ShareKaroLogo';
import { Home, Search, User, LogOut, Plus, Bell, MessageCircle, ShoppingCart, ChevronDown, Settings, X, Sparkles } from 'lucide-react';

export default function Navbar({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState<{ title: string; content: string } | null>(null);
  const prevUnreadRef = useRef<number>(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      prevUnreadRef.current = 0;
      return;
    }

    let cancelled = false;
    const checkUnread = async () => {
      try {
        const res = await notificationAPI.unreadCount();
        const count = Number(res.data?.unread_count ?? res.data?.count ?? 0);
        if (cancelled) return;
        if (count > prevUnreadRef.current && prevUnreadRef.current !== 0) {
          try {
            const listRes = await notificationAPI.list({ limit: 1 });
            const latest = listRes.data?.[0];
            if (latest && !latest.is_read) {
              setToast({ title: latest.title, content: latest.content });
              setTimeout(() => setToast(null), 5000);
            }
          } catch {}
        }
        prevUnreadRef.current = count;
        setUnreadCount(count);
      } catch {}
    };

    checkUnread();
    const timer = setInterval(checkUnread, 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [isAuthenticated, location.pathname]);

  const handleLogout = () => {
    setProfileOpen(false);
    logout();
    navigate('/');
  };

  return (
    <>
      <nav className="sticky top-0 z-50 bg-slate-950/88 backdrop-blur-2xl border-b border-white/10 shadow-[0_8px_30px_rgba(2,6,23,0.45)]">
        {/* Top subtle glowing gradient hairline */}
        <div className="h-[2px] w-full bg-gradient-to-r from-primary-600 via-amber-400 to-orange-500 animate-gradient" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center gap-4">

            {/* ── 3D Logo ── */}
            <Link to="/" className="flex-shrink-0">
              <ShareKaroLogo size={38} dark />
            </Link>

            {/* ── Center glass pill nav (Desktop) ── */}
            <div className="hidden md:flex items-center gap-1 bg-white/[0.06] border border-white/10 rounded-2xl p-1 backdrop-blur-md">
              <NavLink to="/" icon={<Home size={15} />} label="Home" active={location.pathname === '/'} />
              <NavLink to="/marketplace" icon={<Search size={15} />} label="Marketplace" active={location.pathname.startsWith('/marketplace')} />
              <NavLink to="/wanted-requests" icon={<ShoppingCart size={15} />} label="Requests" active={location.pathname.startsWith('/wanted-requests')} />
              {isAuthenticated && (
                <NavLink
                  to="/messages"
                  icon={<MessageCircle size={15} />}
                  label="Messages"
                  active={location.pathname.startsWith('/messages')}
                  badge={unreadCount > 0 ? unreadCount : undefined}
                />
              )}
            </div>

            {/* ── Right actions (Desktop) ── */}
            <div className="hidden md:flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/listings/create"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-extrabold text-sm shadow-lg shadow-amber-500/20 hover:scale-[1.04] hover:shadow-amber-500/35 transition"
                  >
                    <Plus size={16} strokeWidth={2.5} /> List Item
                  </Link>

                  <Link
                    to="/notifications"
                    className={`relative p-2.5 rounded-xl border transition ${
                      location.pathname === '/notifications'
                        ? 'bg-white/15 border-amber-400/50 text-amber-300'
                        : 'bg-white/[0.06] border-white/10 text-white/80 hover:bg-white/15 hover:text-white'
                    }`}
                    title="Notifications"
                  >
                    <Bell size={17} className={unreadCount > 0 ? 'animate-pulse text-amber-300' : ''} />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-lg ring-2 ring-slate-950">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Link>

                  <div className="relative" ref={dropdownRef}>
                    <button
                      onClick={() => setProfileOpen(!profileOpen)}
                      className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl text-sm font-semibold text-white bg-white/[0.06] hover:bg-white/15 border border-white/10 transition"
                    >
                      <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-amber-400 rounded-lg flex items-center justify-center text-white text-xs font-black flex-shrink-0 shadow">
                        {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <span className="max-w-[88px] truncate">{user?.full_name?.split(' ')[0] || 'Profile'}</span>
                      <ChevronDown size={14} className={`text-white/70 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {profileOpen && (
                      <div className="absolute right-0 mt-2.5 w-60 bg-slate-900/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl overflow-hidden animate-slide-up text-white">
                        <div className="px-4 py-3.5 bg-gradient-to-r from-primary-600/30 to-amber-500/20 border-b border-white/10">
                          <p className="text-sm font-bold truncate">{user?.full_name}</p>
                          <p className="text-xs text-white/60 truncate">{user?.email}</p>
                          {user?.average_rating != null && user.average_rating > 0 && (
                            <p className="text-xs text-amber-300 font-semibold mt-1 flex items-center gap-1">
                              <Sparkles size={11} /> ★ {user.average_rating.toFixed(1)} rating
                            </p>
                          )}
                        </div>

                        <Link to="/dashboard" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/85 hover:bg-white/10 hover:text-white transition">
                          <Home size={15} className="text-amber-300" /> Dashboard
                        </Link>
                        {user?.role === 'admin' && (
                          <Link to="/admin" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-amber-300 font-semibold hover:bg-white/10 transition">
                            <Sparkles size={15} /> Admin Console
                          </Link>
                        )}
                        <Link to="/profile" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/85 hover:bg-white/10 hover:text-white transition">
                          <User size={15} className="text-amber-300" /> My Profile
                        </Link>
                        <Link to="/transactions" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/85 hover:bg-white/10 hover:text-white transition">
                          <Settings size={15} className="text-amber-300" /> Transactions
                        </Link>
                        <Link to="/notifications" onClick={() => setProfileOpen(false)} className="flex items-center justify-between px-4 py-2.5 text-sm text-white/85 hover:bg-white/10 hover:text-white transition">
                          <span className="flex items-center gap-3"><Bell size={15} className="text-amber-300" /> Notifications</span>
                          {unreadCount > 0 && (
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-red-500 text-white rounded-full">{unreadCount}</span>
                          )}
                        </Link>

                        <div className="border-t border-white/10" />

                        <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/15 transition">
                          <LogOut size={15} /> Logout
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <Link
                  to="/login"
                  className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-2 font-extrabold text-slate-950 text-sm shadow-lg shadow-amber-500/20 hover:scale-[1.04] transition"
                >
                  Log in
                </Link>
              )}
            </div>

            {/* ── Mobile ── */}
            <div className="md:hidden flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <Link to="/notifications" className="relative p-2 text-white/85">
                    <Bell size={18} />
                    {unreadCount > 0 && (
                      <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </Link>
                  <button onClick={handleLogout} className="text-sm font-semibold text-red-400">
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="text-sm font-bold text-amber-300">
                  Login
                </Link>
              )}
            </div>

          </div>
        </div>
      </nav>

      {/* ── Live Floating Notification Toast ── */}
      {toast && (
        <div
          onClick={() => { setToast(null); navigate('/notifications'); }}
          className="fixed bottom-5 right-5 z-[100] max-w-sm bg-slate-900/95 backdrop-blur-xl text-white p-4 rounded-2xl shadow-2xl border border-amber-400/30 cursor-pointer animate-slide-up flex items-start gap-3 hover:scale-[1.02] transition"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-amber-500 flex items-center justify-center flex-shrink-0 shadow">
            <Bell size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate">{toast.title}</p>
            <p className="text-xs text-white/75 line-clamp-2 mt-0.5">{toast.content}</p>
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setToast(null); }}
            className="text-white/50 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </>
  );
}

function NavLink({
  to,
  icon,
  label,
  active,
  badge,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: number;
}) {
  return (
    <Link
      to={to}
      className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
        active
          ? 'bg-gradient-to-r from-primary-600 to-orange-600 text-white shadow-lg shadow-primary-600/30'
          : 'text-white/75 hover:bg-white/10 hover:text-white'
      }`}
    >
      {icon} {label}
      {badge && badge > 0 && (
        <span className="ml-0.5 min-w-[18px] h-[18px] px-1 bg-gradient-to-r from-red-500 to-orange-500 text-white text-[10px] font-black rounded-full flex items-center justify-center shadow ring-2 ring-slate-950">
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </Link>
  );
}
