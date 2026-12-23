import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import AnimatedBackdrop from '../components/AnimatedBackdrop';
import ShareKaroLogo from '../components/ShareKaroLogo';
import { Mail, Lock, AlertCircle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const getErrorMessage = (detail: unknown) => {
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
      return detail.map((issue: any) => issue?.msg || 'Invalid sign-in details.').join(' ');
    }
    return 'Login failed. Please check your email and password.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.login({ email: email.trim(), password });
      localStorage.setItem('token', res.data.access_token);
      const me = await authAPI.getMe();
      const user = me.data;
      localStorage.setItem('user', JSON.stringify(user));
      login(res.data.access_token, user);
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err: any) {
      if (!err.response) {
        setError('Cannot connect to the backend. Start it on http://localhost:8000, then try again.');
      } else {
        setError(getErrorMessage(err.response.data?.detail));
      }
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] relative flex items-center justify-center px-4 py-12 text-white">
      <AnimatedBackdrop variant="warm" />

      <div className="relative z-10 w-full max-w-4xl grid md:grid-cols-2 rounded-3xl overflow-hidden border border-white/15 bg-slate-900/65 backdrop-blur-2xl shadow-[0_30px_90px_rgba(0,0,0,0.65)] animate-slide-up">
        {/* Left brand showcase panel */}
        <div className="hidden md:flex flex-col justify-between p-10 bg-gradient-to-br from-slate-950/90 via-primary-950/60 to-amber-950/50 border-r border-white/10">
          <div>
            <ShareKaroLogo size={42} dark />
            <h2 className="mt-10 text-3xl font-semibold tracking-tight leading-snug text-white">
              Welcome back to your campus exchange.
            </h2>
            <p className="mt-3 text-sm text-white/65 leading-relaxed">
              Borrow smarter, lend safely, and connect instantly with real-time chat, voice notes, and smart notifications.
            </p>
          </div>

          <div className="space-y-3 text-xs text-white/75">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/10">
              <ShieldCheck size={16} className="text-emerald-400 flex-shrink-0" />
              <span>Role-based Student & Admin Dashboards</span>
            </div>
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.04] border border-white/10">
              <Sparkles size={16} className="text-amber-300 flex-shrink-0" />
              <span>Works with any personal or campus email</span>
            </div>
          </div>
        </div>

        {/* Right clean login form */}
        <div className="p-8 sm:p-10">
          <div className="mb-7">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-amber-300/90 mb-1.5">Sign in</p>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Access your account</h1>
            <p className="text-sm text-white/55 mt-1">Enter your credentials to continue.</p>
          </div>

          {error && (
            <div className="mb-5 bg-red-500/15 border border-red-400/30 text-red-200 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
              <AlertCircle size={16} className="flex-shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-white/75 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-3.5 text-white/40" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-white placeholder-white/30 text-sm focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/20 outline-none transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-white/75 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-3.5 text-white/40" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-white placeholder-white/30 text-sm focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/20 outline-none transition"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20 hover:shadow-amber-500/35 hover:-translate-y-0.5 disabled:opacity-50 transition flex items-center justify-center gap-2"
            >
              {loading ? 'Signing in…' : 'Sign In'} <ArrowRight size={16} />
            </button>
          </form>

          {/* One-click demo credential pills */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <p className="text-[11px] uppercase tracking-wider text-white/45 mb-2.5">Quick Demo Fill</p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => fillDemo('student1@lpu.edu.in', 'password123')}
                className="py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-medium text-white/80 transition"
              >
                Student Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin@sharekaro.local', 'admin123')}
                className="py-2 px-3 rounded-xl bg-white/[0.05] hover:bg-white/10 border border-white/10 text-xs font-medium text-amber-300/90 transition"
              >
                Admin Demo
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-white/55">
            New to ShareKaro?{' '}
            <Link to="/register" className="text-amber-300 font-medium hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
