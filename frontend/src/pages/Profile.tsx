import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import AnimatedBackdrop from '../components/AnimatedBackdrop';
import TiltCard from '../components/TiltCard';
import { User, ShieldCheck, Star, Mail, MapPin, Pencil, X } from 'lucide-react';

export default function Profile() {
  const { setUser } = useAuth();
  const [p, setP] = useState<any>(null);
  const [load, setLoad] = useState(true);
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({ fn: '', ph: '', dept: '', course: '', hb: '' });
  const [err, setErr] = useState('');
  const [sl, setSL] = useState(false);

  useEffect(() => {
    userAPI
      .getProfile()
      .then((r) => {
        setP(r.data);
        setF({ fn: r.data.full_name || '', ph: r.data.phone || '', dept: r.data.department || '', course: r.data.course || '', hb: r.data.hostel_block || '' });
        setLoad(false);
      })
      .catch(() => setLoad(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setSL(true);
    try {
      const res = await userAPI.updateProfile({ full_name: f.fn, phone: f.ph, department: f.dept, course: f.course, hostel_block: f.hb });
      setUser(res.data);
      setP(res.data);
      setEdit(false);
    } catch (err: any) {
      setErr(err.response?.data?.detail || 'Failed to update profile.');
    } finally {
      setSL(false);
    }
  };

  if (load || !p) {
    return (
      <div className="min-h-[calc(100vh-4rem)] relative flex items-center justify-center text-white">
        <AnimatedBackdrop variant="aurora" />
        <div className="relative z-10 w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] relative text-white p-4 sm:p-6 lg:p-8">
      <AnimatedBackdrop variant="aurora" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-6 animate-slide-up">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-amber-300 font-semibold mb-1">Member Identity</p>
            <h1 className="text-3xl font-semibold tracking-tight">My Profile</h1>
          </div>
          <button
            onClick={() => setEdit(!edit)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-semibold text-sm shadow-lg hover:scale-[1.03] transition"
          >
            {edit ? <><X size={15} /> Cancel</> : <><Pencil size={15} /> Edit Profile</>}
          </button>
        </div>

        <TiltCard intensity={4} className="rounded-3xl">
          <div className="rounded-3xl bg-slate-900/70 backdrop-blur-2xl border border-white/15 shadow-2xl overflow-hidden">
            <div className="h-28 bg-gradient-to-r from-slate-800 via-primary-800/80 to-amber-600/75 relative" />
            <div className="px-6 sm:px-8 pb-8">
              <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center -mt-12 mb-6">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-slate-950 text-4xl font-black shadow-2xl ring-4 ring-slate-900 flex-shrink-0">
                  {(p.full_name || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0 sm:pt-12">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-2xl font-semibold text-white">{p.full_name}</h2>
                    {p.is_verified && (
                      <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        <ShieldCheck size={12} /> Verified
                      </span>
                    )}
                    <span className="text-[11px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 text-white/75 border border-white/10">
                      {p.role}
                    </span>
                  </div>
                  <p className="text-white/60 text-sm flex items-center gap-1.5 mt-1"><Mail size={13} /> {p.email}</p>
                  <p className="text-white/50 text-xs flex items-center gap-2 mt-1">
                    {p.department && <span>{p.department}</span>}
                    {p.course && <span>• {p.course}</span>}
                    {p.hostel_block && <span className="flex items-center gap-1">• <MapPin size={11} /> {p.hostel_block}</span>}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10">
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                  <div className="text-2xl font-semibold text-amber-300 flex items-center justify-center gap-1">
                    <Star size={18} className="fill-amber-300" /> {p.average_rating?.toFixed(1) || '0.0'}
                  </div>
                  <div className="text-white/50 text-xs mt-0.5">Rating</div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                  <div className="text-2xl font-semibold text-white">{p.completed_transactions || 0}</div>
                  <div className="text-white/50 text-xs mt-0.5">Transactions</div>
                </div>
                <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                  <div className="text-2xl font-semibold text-white">{p.active_listings || 0}</div>
                  <div className="text-white/50 text-xs mt-0.5">Listings</div>
                </div>
              </div>
            </div>
          </div>
        </TiltCard>

        {edit && (
          <div className="rounded-3xl bg-slate-900/75 backdrop-blur-2xl border border-white/15 p-6 sm:p-8 shadow-2xl">
            <h3 className="text-lg font-semibold mb-5">Edit Profile Details</h3>
            {err && <div className="bg-red-500/15 border border-red-400/30 text-red-200 px-4 py-3 rounded-xl mb-5 text-sm flex items-center gap-2"><User size={16} /> {err}</div>}
            <form onSubmit={save} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div><label className="block text-xs text-white/65 mb-1.5">Full Name</label><input type="text" value={f.fn} onChange={(e) => setF({ ...f, fn: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-white text-sm focus:border-amber-400 outline-none" required /></div>
                <div><label className="block text-xs text-white/65 mb-1.5">Phone</label><input type="text" value={f.ph} onChange={(e) => setF({ ...f, ph: e.target.value })} placeholder="+91 XXXXX XXXXX" className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-white text-sm focus:border-amber-400 outline-none" /></div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div><label className="block text-xs text-white/65 mb-1.5">Department</label><input type="text" value={f.dept} onChange={(e) => setF({ ...f, dept: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-white text-sm focus:border-amber-400 outline-none" /></div>
                <div><label className="block text-xs text-white/65 mb-1.5">Course</label><input type="text" value={f.course} onChange={(e) => setF({ ...f, course: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-white text-sm focus:border-amber-400 outline-none" /></div>
              </div>
              <div><label className="block text-xs text-white/65 mb-1.5">Hostel / Block</label><input type="text" value={f.hb} onChange={(e) => setF({ ...f, hb: e.target.value })} placeholder="Block A" className="w-full px-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-white text-sm focus:border-amber-400 outline-none" /></div>
              <button type="submit" disabled={sl} className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 py-3.5 rounded-xl font-semibold text-sm disabled:opacity-50 transition">
                {sl ? 'Saving…' : 'Save Changes'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
