import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../services/api';
import AnimatedBackdrop from '../components/AnimatedBackdrop';
import TiltCard from '../components/TiltCard';
import { Users, Package, ArrowLeftRight, ShieldCheck, AlertTriangle, Activity, ArrowRight, RefreshCw } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'admin') {
      load();
    } else {
      setLoading(false);
    }
  }, [user]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminAPI.dashboard();
      setStats(res.data);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not load admin metrics. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center text-white relative">
        <AnimatedBackdrop variant="cyber" />
        <div className="text-center p-8 rounded-3xl bg-slate-900/70 backdrop-blur-xl border border-white/10">
          <p className="mb-4 text-white/80">Please sign in to access the Admin Console.</p>
          <Link to="/login" className="px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-semibold text-sm">Go to Login</Link>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center text-white relative">
        <AnimatedBackdrop variant="cyber" />
        <div className="text-center p-8 rounded-3xl bg-slate-900/70 backdrop-blur-xl border border-white/10 max-w-md">
          <ShieldCheck size={40} className="mx-auto text-amber-300 mb-3" />
          <h2 className="text-xl font-semibold mb-2">Admin Access Required</h2>
          <p className="text-sm text-white/60 mb-5">Your current account ({user.email}) is registered as a {user.role}.</p>
          <Link to="/dashboard" className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium text-sm transition">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Users', value: stats?.total_users ?? 0, sub: `${stats?.total_students ?? 0} students`, icon: <Users size={20} />, color: 'from-blue-500 to-cyan-400' },
    { label: 'Active Listings', value: stats?.active_listings ?? 0, sub: `${stats?.total_listings ?? 0} total`, icon: <Package size={20} />, color: 'from-emerald-500 to-teal-400' },
    { label: 'Transactions', value: stats?.total_transactions ?? 0, sub: 'All-time exchanges', icon: <ArrowLeftRight size={20} />, color: 'from-violet-500 to-fuchsia-400' },
    { label: 'Pending Verifications', value: stats?.pending_verifications ?? 0, sub: 'Awaiting review', icon: <ShieldCheck size={20} />, color: 'from-amber-400 to-orange-500' },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] relative text-white p-4 sm:p-6 lg:p-8">
      <AnimatedBackdrop variant="cyber" />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="rounded-3xl bg-slate-900/65 backdrop-blur-2xl border border-white/10 p-6 sm:p-8 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-2xl">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300 mb-2">
              <Activity size={13} /> System Command Center
            </span>
            <h1 className="text-3xl font-semibold tracking-tight">Admin Dashboard</h1>
            <p className="text-white/60 text-sm mt-1">Real-time platform health, moderation queue, and activity overview.</p>
          </div>
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-medium transition disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 bg-red-500/15 border border-red-400/30 text-red-200 px-4 py-3 rounded-2xl text-sm">
            {error}
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {statCards.map((c) => (
            <TiltCard key={c.label} intensity={7} className="rounded-2xl">
              <div className="h-full p-6 rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/10 shadow-xl">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center text-white shadow-lg`}>
                    {c.icon}
                  </div>
                  <span className="text-[11px] text-white/45 font-medium">{c.sub}</span>
                </div>
                <p className="text-xs uppercase tracking-wider text-white/55">{c.label}</p>
                <p className="text-3xl font-semibold mt-1">{loading ? '—' : c.value}</p>
              </div>
            </TiltCard>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-slate-900/65 backdrop-blur-xl border border-white/10 p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <AlertTriangle size={18} className="text-amber-400" /> Moderation Queue
              </h2>
              <span className="text-xs px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/25">
                {stats?.open_reports ?? 0} open
              </span>
            </div>
            <p className="text-sm text-white/60 mb-6">
              Monitor user reports, verify student accounts, and ensure safe campus exchanges.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/marketplace" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-semibold text-sm hover:opacity-95 transition">
                Review Marketplace <ArrowRight size={15} />
              </Link>
              <Link to="/transactions" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-medium text-sm transition">
                Inspect Transactions
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-slate-900/65 backdrop-blur-xl border border-white/10 p-6 shadow-xl">
            <h2 className="text-lg font-semibold mb-4">Quick Telemetry</h2>
            <div className="space-y-3">
              {[
                { label: 'Admin Accounts', val: stats?.total_admins ?? 0 },
                { label: 'Registered Students', val: stats?.total_students ?? 0 },
                { label: 'Total Listings Created', val: stats?.total_listings ?? 0 },
                { label: 'Pending Verifications', val: stats?.pending_verifications ?? 0 },
              ].map((row) => (
                <div key={row.label} className="flex items-center justify-between px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10">
                  <span className="text-sm text-white/75">{row.label}</span>
                  <span className="text-sm font-semibold text-amber-300">{loading ? '—' : row.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
