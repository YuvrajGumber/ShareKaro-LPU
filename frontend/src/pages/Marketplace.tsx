import { useEffect, useState } from 'react';
import { categoryAPI, listingAPI, imageUrl } from '../services/api';
import { Search, Plus, List, Trash2, Edit3, Eye, LayoutGrid, AlignJustify, X, Sparkles, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AnimatedBackdrop from '../components/AnimatedBackdrop';
import TiltCard from '../components/TiltCard';
import ConfirmModal from '../components/ConfirmModal';

export default function Marketplace() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [priceFilter, setPriceFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'free' | 'low'>('newest');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [quickView, setQuickView] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string>('');
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  useEffect(() => {
    categoryAPI.list().then((r) => setCategories(r.data)).catch(() => {});
    loadListings();
  }, []);

  const loadListings = async (overrideCat?: number | null) => {
    setLoading(true);
    try {
      const cat = overrideCat !== undefined ? overrideCat : categoryId;
      const maxPrice = priceFilter && priceFilter !== '0' ? Number(priceFilter) : undefined;
      const res = await listingAPI.list({
        search: search || undefined,
        category_id: cat || undefined,
        max_price: maxPrice,
        free_only: priceFilter === '0' ? true : undefined,
      });
      setListings(res.data);
    } catch {}
    setLoading(false);
  };

  const handleDelete = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTarget(id);
  };

  const confirmDelete = async () => {
    if (deleteTarget === null) return;
    setDeleting(String(deleteTarget));
    try {
      await listingAPI.delete(deleteTarget);
      setListings((prev) => prev.filter((l) => l.id !== deleteTarget));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to delete listing');
    } finally {
      setDeleting('');
    }
  };

  const handleEdit = (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(`/listings/${id}/edit`);
  };

  const sorted = [...listings].sort((a, b) => {
    if (sortBy === 'free') return (a.price === 0 ? -1 : 1) - (b.price === 0 ? -1 : 1);
    if (sortBy === 'low') return a.price - b.price;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const freeCount = listings.filter((l) => l.price === 0).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] relative text-white p-4 sm:p-6 lg:p-8">
      <AnimatedBackdrop variant="aurora" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* ── Pro Hero Header ── */}
        <div className="relative overflow-hidden rounded-3xl bg-slate-900/65 backdrop-blur-2xl border border-white/10 p-6 sm:p-9 mb-6 shadow-2xl animate-slide-up">
          <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 rounded-full bg-amber-400/15 blur-3xl" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300 bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-full mb-3">
                <Sparkles size={12} /> Live Campus Marketplace
              </span>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                Discover & Borrow
              </h1>
              <p className="text-white/60 text-sm sm:text-base mt-1.5 max-w-xl">
                Explore peer-shared gear, books, and electronics with instant chat and safe campus handover.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-white/[0.05] border border-white/10 text-center min-w-[90px]">
                <p className="text-xl font-semibold text-white">{listings.length}</p>
                <p className="text-[10px] uppercase tracking-wider text-white/50">Active</p>
              </div>
              <div className="px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 text-center min-w-[90px]">
                <p className="text-xl font-semibold text-emerald-300">{freeCount}</p>
                <p className="text-[10px] uppercase tracking-wider text-emerald-200/70">Free</p>
              </div>
              <Link
                to="/listings/create"
                className="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20 hover:scale-[1.03] transition flex items-center gap-2"
              >
                <Plus size={18} /> List an Item
              </Link>
            </div>
          </div>
        </div>

        {/* ── Search, Category Chips & Controls ── */}
        <div className="rounded-2xl bg-slate-900/60 backdrop-blur-2xl border border-white/10 p-4 shadow-xl mb-6 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={17} className="absolute left-3.5 top-3.5 text-white/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') loadListings(); }}
                placeholder="Search textbooks, cameras, calculators, notes…"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.06] border border-white/15 text-white placeholder-white/35 text-sm focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/20 outline-none transition"
              />
            </div>
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="px-4 py-3 rounded-xl bg-slate-900 border border-white/15 text-white text-sm outline-none focus:border-amber-400/70"
            >
              <option value="">Any Price</option>
              <option value="0">Free Only</option>
              <option value="500">Under ₹500</option>
              <option value="1000">Under ₹1,000</option>
              <option value="5000">Under ₹5,000</option>
            </select>
            <button
              onClick={() => loadListings()}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-orange-500 text-white font-semibold text-sm hover:opacity-95 transition shadow-lg"
            >
              Search
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setCategoryId(null); loadListings(null); }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition border ${
                  categoryId === null
                    ? 'bg-amber-400 text-slate-950 border-amber-300 font-semibold shadow'
                    : 'bg-white/[0.05] text-white/75 border-white/10 hover:bg-white/10'
                }`}
              >
                All Categories
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    const next = categoryId === c.id ? null : c.id;
                    setCategoryId(next);
                    loadListings(next);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition border ${
                    categoryId === c.id
                      ? 'bg-amber-400 text-slate-950 border-amber-300 font-semibold shadow'
                      : 'bg-white/[0.05] text-white/75 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white/[0.06] border border-white/10 rounded-xl p-1">
                {([
                  ['newest', 'Newest'],
                  ['free', 'Free'],
                  ['low', 'Low ₹'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setSortBy(key)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                      sortBy === key ? 'bg-white text-slate-950 font-semibold' : 'text-white/65 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 bg-white/[0.06] border border-white/10 rounded-xl p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition ${viewMode === 'grid' ? 'bg-amber-400 text-slate-950' : 'text-white/60 hover:text-white'}`}
                  title="Grid view"
                >
                  <LayoutGrid size={14} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition ${viewMode === 'list' ? 'bg-amber-400 text-slate-950' : 'text-white/60 hover:text-white'}`}
                  title="List view"
                >
                  <AlignJustify size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Loading Skeleton ── */}
        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-3xl bg-white/[0.06] border border-white/10 animate-pulse" />
            ))}
          </div>
        )}

        {/* ── Empty State ── */}
        {!loading && sorted.length === 0 && (
          <div className="rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 text-center py-20 px-6">
            <div className="w-20 h-20 rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center mx-auto mb-5 animate-float">
              <List size={34} className="text-amber-300" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-2">No listings match your filter</h3>
            <p className="text-white/55 text-sm mb-6">Try another search or be the first to list this item.</p>
            <button onClick={() => { setSearch(''); setCategoryId(null); setPriceFilter(''); loadListings(null); }} className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium transition">
              Reset Filters
            </button>
          </div>
        )}

        {/* ── Listings Grid / List ── */}
        {!loading && sorted.length > 0 && (
          <div className={viewMode === 'grid' ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-7' : 'space-y-4'}>
            {sorted.map((l: any) => {
              const isOwner = user && l.owner_id === user.id;
              const imgSrc = imageUrl(l.primary_image);
              return (
                <TiltCard key={l.id} intensity={6} className="rounded-3xl">
                  <Link
                    to={`/listings/${l.id}`}
                    className={`group relative rounded-3xl overflow-hidden border border-white/10 bg-slate-900/70 backdrop-blur-xl hover:border-amber-400/40 shadow-xl transition h-full ${
                      viewMode === 'list' ? 'flex flex-col sm:flex-row' : 'block'
                    }`}
                  >
                    <div className={`relative overflow-hidden bg-slate-800/80 ${viewMode === 'list' ? 'sm:w-64 h-48 sm:h-auto flex-shrink-0' : 'h-60'}`}>
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={l.title}
                          className="relative z-10 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                          onError={(e: any) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-white/25 gap-1">
                          <List size={34} />
                          <span className="text-[11px]">No photo</span>
                        </div>
                      )}
                      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

                      {l.price === 0 && (
                        <span className="absolute z-20 top-3 left-3 bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                          FREE
                        </span>
                      )}
                      {!l.is_available && (
                        <span className="absolute z-20 top-3 left-3 bg-slate-700 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">
                          Unavailable
                        </span>
                      )}

                      <div className="absolute z-20 bottom-3 right-3 flex gap-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
                        <button
                          type="button"
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setQuickView(l); }}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950/80 backdrop-blur border border-white/20 text-white text-[11px] font-medium hover:bg-amber-400 hover:text-slate-950 transition flex items-center gap-1"
                        >
                          <Eye size={12} /> Preview
                        </button>
                      </div>

                      {isOwner && (
                        <div className="absolute z-20 top-3 right-3 flex gap-1.5">
                          <button
                            onClick={(e) => handleEdit(l.id, e)}
                            className="p-2 bg-slate-950/80 backdrop-blur border border-white/20 rounded-lg text-amber-300 hover:bg-amber-400 hover:text-slate-950 transition"
                            title="Edit"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={(e) => handleDelete(l.id, e)}
                            disabled={deleting === String(l.id)}
                            className="p-2 bg-slate-950/80 backdrop-blur border border-white/20 rounded-lg text-red-400 hover:bg-red-500 hover:text-white transition"
                            title="Delete"
                          >
                            {deleting === String(l.id) ? <div className="w-3.5 h-3.5 border-2 border-current rounded-full animate-spin" /> : <Trash2 size={14} />}
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h3 className="font-semibold text-white text-lg line-clamp-1 group-hover:text-amber-300 transition">{l.title}</h3>
                          <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md bg-white/[0.08] text-white/75 border border-white/10">
                            {l.condition}
                          </span>
                        </div>
                        <p className="text-white/55 text-sm line-clamp-2 mb-4">{l.description}</p>
                      </div>

                      <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                        <div>
                          <span className="text-xl font-semibold text-amber-300">
                            {l.price === 0 ? 'Free' : `₹${l.price}`}
                          </span>
                          <span className="block text-[11px] text-white/45 flex items-center gap-1 mt-0.5">
                            <MapPin size={10} /> {l.hostel_block || 'Campus handover'}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-medium text-white/80 block">{l.owner_name || 'Member'}</span>
                          <span className="text-[10px] text-white/40">{new Date(l.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                </TiltCard>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Quick Preview Modal ── */}
      {quickView && (
        <div onClick={() => setQuickView(null)} className="fixed inset-0 z-[90] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-slide-up">
          <div onClick={(e) => e.stopPropagation()} className="max-w-lg w-full rounded-3xl overflow-hidden bg-slate-900 border border-white/15 shadow-2xl text-white">
            <div className="relative h-60 bg-slate-800">
              {quickView.primary_image ? (
                <img src={imageUrl(quickView.primary_image)} alt={quickView.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/25"><List size={40} /></div>
              )}
              <button onClick={() => setQuickView(null)} className="absolute top-3 right-3 p-2 rounded-full bg-black/60 hover:bg-black text-white">
                <X size={16} />
              </button>
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-semibold">{quickView.title}</h3>
              <p className="text-white/65 text-sm mt-2">{quickView.description}</p>
              <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/10">
                <span className="text-2xl font-semibold text-amber-300">
                  {quickView.price === 0 ? 'Free' : `₹${quickView.price}`}
                </span>
                <Link
                  to={`/listings/${quickView.id}`}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-semibold text-sm"
                >
                  Open Full Listing
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete this listing?"
        description="This will remove your listing from the Marketplace and Dashboard. You can create a new one anytime."
        confirmLabel="Yes, delete"
        loading={deleteTarget !== null && deleting === String(deleteTarget)}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
