import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, MapPin, Shield, Sparkles, Users, MessageCircle, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LPU_HERO_IMG = 'https://www.collegebatch.com/static/clg-gallery/lpu-jalandhar-360559.webp';

export default function Landing() {
  const { isAuthenticated } = useAuth();
  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden">

      {/* ── 3D Animated Hero ────────────────────────────────── */}
      <section className="relative isolate overflow-hidden text-white min-h-[86vh] flex items-center">
        <img
          src={LPU_HERO_IMG}
          alt="LPU campus"
          className="absolute inset-0 w-full h-full object-cover object-center scale-105"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-900/70 to-primary-900/75" />

        {/* Ambient animated glowing orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary-500/30 blur-3xl animate-glow-pulse" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-[28rem] h-[28rem] rounded-full bg-amber-400/25 blur-3xl animate-glow-pulse" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left copy */}
          <div className="animate-slide-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 backdrop-blur-md px-4 py-1.5 text-sm font-semibold mb-6 shimmer-badge">
              <Sparkles size={15} className="text-yellow-300" />
              <span>Share smarter across <span className="text-yellow-300 font-bold">LPU Campus</span></span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.08] mb-6 drop-shadow-lg">
              Your Campus.
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-orange-400">
                Unlocked.
              </span>
            </h1>

            <p className="text-lg text-white/85 mb-8 max-w-xl leading-relaxed">
              Swap gear, share textbooks, and chat in real time with voice notes & instant alerts — built to turn idle student items into a living campus economy.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-9">
              {!isAuthenticated ? (
                <Link
                  to="/register"
                  className="px-7 py-4 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-extrabold rounded-2xl shadow-xl shadow-amber-500/30 hover:scale-[1.03] hover:-translate-y-0.5 transition flex items-center justify-center gap-2"
                >
                  Join ShareKaro Free <ArrowRight size={18} />
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  className="px-7 py-4 bg-gradient-to-r from-primary-500 to-orange-500 text-white font-extrabold rounded-2xl shadow-xl shadow-primary-500/30 hover:scale-[1.03] hover:-translate-y-0.5 transition flex items-center justify-center gap-2"
                >
                  Open Dashboard <ArrowRight size={18} />
                </Link>
              )}
              <Link
                to="/marketplace"
                className="px-7 py-4 glass-dark text-white font-semibold rounded-2xl hover:bg-white/20 hover:-translate-y-0.5 transition flex items-center justify-center gap-2"
              >
                Explore Marketplace
              </Link>
            </div>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
              <span className="flex items-center gap-1.5"><Shield size={15} className="text-yellow-300" /> Safe handovers</span>
              <span className="flex items-center gap-1.5"><MapPin size={15} className="text-yellow-300" /> Hostel-to-hostel</span>
              <span className="flex items-center gap-1.5"><MessageCircle size={15} className="text-yellow-300" /> Instant chat</span>
            </div>
          </div>

          {/* Right 3D Floating Card Showcase */}
          <div className="hidden lg:flex items-center justify-center perspective-1000 relative h-[430px]">
            {/* Back floating card */}
            <div className="absolute top-2 right-6 w-64 glass-dark rounded-3xl p-5 shadow-2xl animate-float-slow rotate-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-white font-bold">
                  <Zap size={18} />
                </div>
                <div>
                  <p className="font-bold text-sm text-white">Instant Request</p>
                  <p className="text-xs text-white/60">Auto-messages owner</p>
                </div>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-emerald-300 to-teal-400" />
              </div>
            </div>

            {/* Center hero 3D card */}
            <div className="relative z-20 w-80 bg-white text-slate-900 rounded-3xl p-5 shadow-[0_32px_70px_-15px_rgba(0,0,0,0.6)] card-3d animate-float">
              <div className="h-44 rounded-2xl overflow-hidden relative mb-4 bg-gradient-to-br from-primary-100 to-amber-100 flex items-center justify-center">
                <img src={LPU_HERO_IMG} alt="Campus preview" className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 bg-emerald-500 text-white text-xs font-extrabold px-2.5 py-1 rounded-full shadow">
                  FREE
                </span>
                <span className="absolute bottom-3 right-3 bg-black/60 backdrop-blur text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                  ★ 4.9
                </span>
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">Engineering Calculator</h3>
              <p className="text-xs text-slate-500 mb-3">BH-1 • Ready for pickup</p>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-primary-600 font-black text-xl">₹0 / day</span>
                <span className="px-3 py-1.5 rounded-xl bg-primary-600 text-white text-xs font-bold">
                  Borrow Now
                </span>
              </div>
            </div>

            {/* Bottom-left floating pill card */}
            <div className="absolute -bottom-3 left-0 z-30 glass-panel rounded-2xl px-4 py-3 shadow-2xl animate-float-delay flex items-center gap-3 text-slate-900 -rotate-2">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-bold text-sm">
                R
              </div>
              <div>
                <p className="text-xs font-bold">Rahul sent a message</p>
                <p className="text-[11px] text-slate-500">"Available near Block 34!"</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats strip ─────────────────────────────────────── */}
      <section className="relative z-20 -mt-10 max-w-5xl mx-auto px-4">
        <div className="glass-panel rounded-3xl shadow-xl p-6 sm:p-8 grid grid-cols-3 gap-4 text-center">
          {[
            { n: '500+', label: 'Active Students' },
            { n: '1,200+', label: 'Items Shared' },
            { n: '₹2L+', label: 'Saved by Borrowing' },
          ].map(({ n, label }) => (
            <div key={label} className="hover:scale-105 transition">
              <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-amber-500">{n}</div>
              <div className="text-xs sm:text-sm text-slate-600 font-medium mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────── */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto perspective-1000">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-primary-600 mb-2">Interactive sharing</p>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-12 text-center">
            Everything you need, within reach
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Users size={24} />,
                title: 'Easy Sign Up',
                desc: 'Join with any personal email (Gmail, Outlook, etc.) or campus email in under 30 seconds.',
                color: 'from-primary-500 to-orange-500',
              },
              {
                icon: <BookOpen size={24} />,
                title: 'List, Edit & Delete',
                desc: 'Post items with live photo previews and manage or delete your own listings anytime.',
                color: 'from-amber-400 to-orange-500',
              },
              {
                icon: <MessageCircle size={24} />,
                title: 'Direct Owner Chat',
                desc: 'Message owners directly or send a borrow request that automatically starts a chat.',
                color: 'from-emerald-500 to-teal-600',
              },
            ].map(({ icon, title, desc, color }) => (
              <div
                key={title}
                className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm card-3d"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${color} text-white rounded-2xl flex items-center justify-center mb-5 shadow-lg`}>
                  {icon}
                </div>
                <h3 className="text-xl font-bold mb-2 text-slate-900">{title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────── */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-xs font-bold uppercase tracking-widest text-primary-600 mb-2">
            Explore campus finds
          </p>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 mb-10 text-center">Browse by category</h2>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { name: 'Books & Notes', emoji: '📚' },
              { name: 'Electronics', emoji: '💻' },
              { name: 'Tools & Equipment', emoji: '🛠️' },
              { name: 'Sports Equipment', emoji: '🏏' },
              { name: 'Photography', emoji: '📷' },
              { name: 'Travel Items', emoji: '🎒' },
            ].map(({ name, emoji }) => (
              <Link
                key={name}
                to="/marketplace"
                className="group p-5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-primary-400 card-3d-subtle flex items-center justify-between"
              >
                <span className="flex items-center gap-3 text-slate-800 font-bold group-hover:text-primary-600 transition">
                  <span className="text-2xl">{emoji}</span> {name}
                </span>
                <ArrowRight
                  size={18}
                  className="text-slate-400 group-hover:text-primary-600 group-hover:translate-x-1 transition"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ──────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden text-white py-24 px-4 text-center">
        <img
          src={LPU_HERO_IMG}
          alt="LPU campus"
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-primary-900/75 to-slate-950/85" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <div className="text-5xl mb-4 animate-float inline-block">🏫</div>
          <h2 className="text-3xl sm:text-4xl font-black mb-4 drop-shadow-lg">
            Ready to start sharing?
          </h2>
          <p className="text-white/80 mb-8">
            Join hundreds saving money by borrowing instead of buying. Sign up with any email!
          </p>
          {!isAuthenticated ? (
            <Link
              to="/register"
              className="px-8 py-4 bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-extrabold rounded-2xl hover:scale-105 transition inline-block shadow-2xl"
            >
              Create Free Account
            </Link>
          ) : (
            <Link
              to="/listings/create"
              className="px-8 py-4 bg-gradient-to-r from-primary-500 to-orange-500 text-white font-extrabold rounded-2xl hover:scale-105 transition inline-block shadow-2xl"
            >
              List Your First Item
            </Link>
          )}
        </div>
      </section>

    </div>
  );
}
