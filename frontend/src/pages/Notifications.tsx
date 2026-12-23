import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { notificationAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import AnimatedBackdrop from '../components/AnimatedBackdrop';
import { Bell, MessageCircle, ShoppingBag, CheckCheck, Sparkles, ArrowUpRight } from 'lucide-react';

export default function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifs, setNotifs] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'messages' | 'requests'>('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      setNotifs((await notificationAPI.list({ limit: 50 })).data);
    } catch {}
    setLoading(false);
  };

  const markRead = async (n: any) => {
    try {
      if (!n.is_read) {
        await notificationAPI.markRead(n.id);
        setNotifs((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
      }
      if (n.type === 'new_message') navigate('/messages');
      else if (n.type === 'rental_request' || n.type === 'transaction_update') navigate('/transactions');
    } catch {}
  };

  const markAllRead = async () => {
    const unread = notifs.filter((n) => !n.is_read);
    await Promise.all(unread.map((n) => notificationAPI.markRead(n.id).catch(() => {})));
    setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
  };

  const unreadCount = notifs.filter((n) => !n.is_read).length;

  const filtered = notifs.filter((n) => {
    if (filter === 'unread') return !n.is_read;
    if (filter === 'messages') return n.type === 'new_message';
    if (filter === 'requests') return n.type === 'rental_request' || n.type === 'transaction_update';
    return true;
  });

  const iconFor = (type: string) => {
    if (type === 'new_message') return <MessageCircle size={18} />;
    if (type === 'rental_request' || type === 'transaction_update') return <ShoppingBag size={18} />;
    return <Bell size={18} />;
  };

  const styleFor = (type: string) => {
    if (type === 'new_message') return { bg: 'from-blue-500 to-indigo-500', bar: 'bg-blue-400', label: 'Message' };
    if (type === 'rental_request') return { bg: 'from-emerald-500 to-teal-500', bar: 'bg-emerald-400', label: 'Request' };
    if (type === 'transaction_update') return { bg: 'from-amber-400 to-orange-500', bar: 'bg-amber-400', label: 'Update' };
    return { bg: 'from-primary-500 to-orange-600', bar: 'bg-primary-400', label: 'Alert' };
  };

  if (!user) return <div className="text-center py-20 text-white">Please log in.</div>;

  return (
    <div className="min-h-[calc(100vh-4rem)] relative text-white p-4 sm:p-6 lg:p-8">
      <AnimatedBackdrop variant="cyber" />

      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="rounded-3xl bg-slate-900/65 backdrop-blur-2xl border border-white/10 p-6 sm:p-8 mb-6 shadow-2xl animate-slide-up">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300 mb-2">
                <Sparkles size={12} /> Live Activity Center
              </span>
              <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-3">
                Notifications
                {unreadCount > 0 && (
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white shadow">
                    {unreadCount} unread
                  </span>
                )}
              </h1>
              <p className="text-white/55 text-sm mt-1">Jump directly to conversations, borrow requests, and updates.</p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold transition"
              >
                <CheckCheck size={15} /> Mark all read
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {([
              ['all', `All (${notifs.length})`],
              ['unread', `Unread (${unreadCount})`],
              ['messages', 'Messages'],
              ['requests', 'Requests'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition border ${
                  filter === key
                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-semibold shadow'
                    : 'bg-white/[0.05] text-white/75 border-white/10 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {loading && (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 rounded-2xl bg-white/[0.06] border border-white/10 animate-pulse" />
              ))}
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 text-center py-20">
              <div className="w-16 h-16 bg-white/[0.06] rounded-2xl flex items-center justify-center mx-auto mb-4 animate-float">
                <Bell size={28} className="text-amber-300" />
              </div>
              <p className="font-semibold text-white text-lg">All caught up</p>
              <p className="text-white/50 text-sm mt-1">Nothing here under this filter yet.</p>
            </div>
          )}

          {!loading && filtered.map((n: any) => {
            const st = styleFor(n.type);
            return (
              <div
                key={n.id}
                onClick={() => markRead(n)}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl border backdrop-blur-xl p-5 flex items-start gap-4 transition hover:-translate-y-0.5 hover:border-amber-400/40 ${
                  n.is_read
                    ? 'bg-slate-900/55 border-white/10'
                    : 'bg-slate-900/80 border-amber-400/35 shadow-lg shadow-amber-500/5'
                }`}
              >
                {!n.is_read && <span className={`absolute left-0 top-0 bottom-0 w-1 ${st.bar}`} />}
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${st.bg} text-white flex items-center justify-center flex-shrink-0 shadow-lg`}>
                  {iconFor(n.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <h4 className={`font-semibold text-sm sm:text-base truncate ${n.is_read ? 'text-white/85' : 'text-white'}`}>
                        {n.title}
                      </h4>
                      <span className="hidden sm:inline-block text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.08] text-white/65 border border-white/10 flex-shrink-0">
                        {st.label}
                      </span>
                    </div>
                    <span className="text-[11px] text-white/40 flex-shrink-0">
                      {new Date(n.created_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-white/60 text-sm leading-relaxed">{n.content}</p>
                </div>
                <ArrowUpRight size={16} className="text-white/30 group-hover:text-amber-300 transition flex-shrink-0 mt-1" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
