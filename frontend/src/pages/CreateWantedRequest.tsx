import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { categoryAPI, wantedRequestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { List, Plus, ArrowLeft, Sparkles } from 'lucide-react';

const LPU_CAMPUS_BG = 'https://images.shiksha.com/mediadata/images/1797941103phpblhAAO.jpeg';

export default function CreateWantedRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cats, setCats] = useState<any[]>([]);
  const [f, setF] = useState({ t: '', d: '', c: '', mb: '', rd: '' });
  const [load, setLoad] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    categoryAPI.list().then((r) => setCats(r.data)).catch(() => {});
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setLoad(true);
    try {
      await wantedRequestAPI.create({
        title: f.t,
        description: f.d,
        category_id: Number(f.c),
        max_budget: f.mb ? Number(f.mb) : undefined,
        required_duration: f.rd,
      });
      navigate('/wanted-requests');
    } catch (e: any) {
      setErr(e.response?.data?.detail || 'Failed to create request.');
    } finally {
      setLoad(false);
    }
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div
      className="min-h-screen relative py-10 px-4 bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${LPU_CAMPUS_BG})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/80 via-slate-900/70 to-primary-900/80 backdrop-blur-[2px]" />
      <div className="relative z-10 max-w-xl mx-auto animate-slide-up">
        <Link to="/wanted-requests" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white mb-4 transition">
          <ArrowLeft size={16} /> Back to Wanted Requests
        </Link>
        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-yellow-300 bg-white/10 border border-white/20 px-3 py-1 rounded-full mb-3">
            <Sparkles size={13} /> Post a Request
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-white drop-shadow">What do you need?</h1>
          <p className="text-white/80 mt-1">Tell others your item, ideal borrow price, and duration.</p>
        </div>

        {err && (
          <div className="bg-red-500/90 text-white px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2 shadow-lg">
            <List size={16} /> {err}
          </div>
        )}

        <form onSubmit={onSubmit} className="bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-white/50 shadow-2xl space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">Item Title</label>
            <input type="text" value={f.t} onChange={(e) => setF({ ...f, t: e.target.value })} placeholder="e.g. Scientific Calculator / Tripod" className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none bg-white" required />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">Description</label>
            <textarea value={f.d} onChange={(e) => setF({ ...f, d: e.target.value })} placeholder="Describe what you need and where you can pick it up..." rows={4} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none bg-white" required />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">Category</label>
            <select value={f.c} onChange={(e) => setF({ ...f, c: e.target.value })} className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none bg-white" required>
              <option value="">Select category</option>
              {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">Your Max Budget (₹)</label>
              <input type="number" inputMode="decimal" min="0" value={f.mb} onChange={(e) => setF({ ...f, mb: e.target.value })} placeholder="e.g. 200 (blank = any)" className="number-input w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none bg-white" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">Duration Needed</label>
              <input type="text" value={f.rd} onChange={(e) => setF({ ...f, rd: e.target.value })} placeholder="e.g. 3 days, 2 weeks" className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none bg-white" />
            </div>
          </div>
          <button type="submit" disabled={load} className="w-full bg-gradient-to-r from-primary-600 to-orange-600 text-white py-4 rounded-2xl font-extrabold hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 transition flex items-center justify-center gap-2 shadow-lg">
            <Plus size={20} /> {load ? 'Posting...' : 'Post Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
