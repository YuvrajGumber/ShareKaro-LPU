import { useEffect, useState } from 'react';
import { wantedRequestAPI, categoryAPI, messageAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Search, MessageCircle, Trash2, Clock, Sparkles, Tag, IndianRupee } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import TiltCard from '../components/TiltCard';
import ConfirmModal from '../components/ConfirmModal';

const LPU_REQ_BG = 'https://images.shiksha.com/mediadata/images/1797941103phpblhAAO.jpeg';

export default function WantedRequests() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reqs, setReqs] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'budget' | 'open'>('newest');
  const [loading, setLoading] = useState(false);
  const [msgLoadingId, setMsgLoadingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    categoryAPI.list().then((r) => setCategories(r.data)).catch(() => {});
    load();
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      setReqs((await wantedRequestAPI.list()).data);
    } catch {}
    setLoading(false);
  };

  const handleOfferHelp = async (req: any) => {
    if (!user) return navigate('/login');
    setMsgLoadingId(req.id);
    try {
      const conv = await messageAPI.createConversation(
        req.requester_id,
        undefined,
        `Request: ${req.title}`,
      );
      navigate(`/messages?conv=${conv.data.id}`);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Could not start conversation');
    } finally {
      setMsgLoadingId(null);
    }
  };

  const handleDelete = (id: number) => setDeleteTarget(id);

  const confirmDelete = async () => {
    if (deleteTarget === null) return;
    setDeleting(true);
    try {
      await wantedRequestAPI.delete(deleteTarget);
      setReqs((prev) => prev.filter((r) => r.id !== deleteTarget));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to delete request');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = reqs
    .filter((r) => {
      if (catFilter && r.category_id !== catFilter) return false;
      if (sortBy === 'open' && r.max_budget) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        r.title?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.category_name?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === 'budget') return (b.max_budget || 0) - (a.max_budget || 0);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  return (
    <div
      className="min-h-screen relative p-4 sm:p-6 lg:p-8 bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${LPU_REQ_BG})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-950/78 via-slate-900/68 to-primary-950/78 backdrop-blur-[2px]" />
      <div className="relative z-10 max-w-7xl mx-auto">

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 text-white p-6 sm:p-10 mb-8 shadow-2xl">
          <div className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-yellow-400/20 blur-3xl animate-glow-pulse" />
          <div className="pointer-events-none absolute left-10 -bottom-16 w-60 h-60 rounded-full bg-primary-400/20 blur-3xl animate-glow-pulse" />
          <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-yellow-300 bg-white/10 border border-white/20 px-3 py-1 rounded-full mb-3">
                <Sparkles size={13} /> Community Wishlist
              </span>
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Wanted Requests</h1>
              <p className="text-white/80 mt-1.5 max-w-xl">
                Can’t find an item in the Marketplace? Post what you need with your budget and let someone lend it to you!
              </p>
            </div>
            <Link
              to={user ? '/wanted-requests/create' : '/login'}
              className="bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 px-6 py-3.5 rounded-2xl font-extrabold hover:scale-105 hover:-translate-y-0.5 transition flex items-center gap-2 shadow-xl flex-shrink-0"
            >
              <Plus size={18} /> Create Request
            </Link>
          </div>
        </div>

        {/* Search & Category Pills */}
        <div className="glass-panel rounded-2xl p-4 shadow-lg mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={18} className="absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search what students are looking for…"
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none text-sm"
              />
            </div>
            <div className="flex items-center gap-1.5 bg-white/80 p-1 rounded-xl border border-slate-200">
              {([
                ['newest', 'Newest'],
                ['budget', 'Highest Budget'],
                ['open', 'Open Budget'],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSortBy(key)}
                  className={`px-3 py-2 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    sortBy === key
                      ? 'bg-slate-900 text-white shadow'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setCatFilter(null)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                  catFilter === null
                    ? 'bg-primary-600 text-white shadow'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-primary-400'
                }`}
              >
                All ({reqs.length})
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCatFilter(catFilter === c.id ? null : c.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                    catFilter === c.id
                      ? 'bg-primary-600 text-white shadow'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-primary-400'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 rounded-3xl bg-white/70 animate-pulse shadow-sm" />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="glass-panel rounded-3xl text-center py-20 px-6 shadow-lg">
            <div className="w-20 h-20 bg-primary-50 rounded-3xl flex items-center justify-center mx-auto mb-5 animate-float">
              <Sparkles size={34} className="text-primary-500" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-900">No requests found</h3>
            <p className="text-slate-500 mt-1 mb-6">Be the first to post what you need to borrow!</p>
            <Link
              to={user ? '/wanted-requests/create' : '/login'}
              className="inline-flex items-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-primary-700 transition shadow-md"
            >
              <Plus size={18} /> Post a Request
            </Link>
          </div>
        )}

        {!loading && filtered.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1000">
            {filtered.map((r: any) => {
              const isMine = user && r.requester_id === user.id;
              return (
                <TiltCard key={r.id} intensity={7} className="rounded-3xl">
                <div
                  className="bg-white/95 backdrop-blur rounded-3xl border border-white p-6 shadow-xl flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-primary-50 text-primary-700 border border-primary-100">
                        <Tag size={11} /> {r.category_name || 'Item Request'}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-black px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-sm">
                        <IndianRupee size={12} /> {r.max_budget ? `Max ${r.max_budget}` : 'Open Budget'}
                      </span>
                    </div>

                    <h3 className="font-black text-xl text-slate-900 line-clamp-1 mb-2">{r.title}</h3>
                    <p className="text-slate-600 text-sm leading-relaxed line-clamp-3 mb-4">{r.description}</p>
                  </div>

                  <div className="space-y-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-1.5 font-semibold text-slate-700">
                        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-amber-500 text-white text-[10px] font-black flex items-center justify-center">
                          {(r.requester_name || 'S').charAt(0).toUpperCase()}
                        </span>
                        {r.requester_name || 'Student'}
                      </span>
                      {r.required_duration && (
                        <span className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-full font-medium">
                          <Clock size={12} /> {r.required_duration}
                        </span>
                      )}
                    </div>

                    {isMine ? (
                      <button
                        onClick={() => handleDelete(r.id)}
                        className="w-full py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-600 font-bold text-sm hover:bg-red-600 hover:text-white transition flex items-center justify-center gap-2"
                      >
                        <Trash2 size={15} /> Delete My Request
                      </button>
                    ) : (
                      <button
                        onClick={() => handleOfferHelp(r)}
                        disabled={msgLoadingId === r.id}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-orange-600 text-white font-bold text-sm hover:shadow-lg hover:scale-[1.02] transition flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        <MessageCircle size={15} />
                        {msgLoadingId === r.id ? 'Opening chat…' : 'I Have This — Message'}
                      </button>
                    )}
                  </div>
                </div>
                </TiltCard>
              );
            })}
          </div>
        )}
      </div>
      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete this request?"
        description="Your wanted request will be removed from the community board."
        confirmLabel="Yes, delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
