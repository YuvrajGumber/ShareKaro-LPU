import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { listingAPI, imageUrl } from '../services/api';
import AnimatedBackdrop from '../components/AnimatedBackdrop';
import TiltCard from '../components/TiltCard';
import ConfirmModal from '../components/ConfirmModal';
import { List, ShieldCheck, Star, Plus, Trash2, Edit2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    listingAPI.list({ owner_id: user.id, limit: 24 }).then((r) => setListings(r.data)).catch(() => {});
  }, [user]);

  const handleDelete = (id: number) => setDeleteTarget(id);

  const confirmDelete = async () => {
    if (deleteTarget === null) return;
    setDeleting(deleteTarget);
    try {
      await listingAPI.delete(deleteTarget);
      setListings((prev) => prev.filter((l) => l.id !== deleteTarget));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to delete listing');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] relative text-white p-4 sm:p-6 lg:p-8">
      <AnimatedBackdrop variant="aurora" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-8 animate-slide-up">
        <div className="rounded-3xl bg-slate-900/65 backdrop-blur-2xl border border-white/10 p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-2xl">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-amber-300 font-semibold mb-1">Student Workspace</p>
            <h1 className="text-3xl font-semibold tracking-tight">Welcome back, {user?.full_name?.split(' ')[0]}</h1>
            <p className="text-white/55 text-sm mt-1">Manage your active listings, track requests, and build your rating.</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/listings/create" className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 rounded-xl font-semibold text-sm hover:scale-[1.03] transition shadow-lg">
              <Plus size={16} /> List Item
            </Link>
            <span className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border ${user?.is_verified ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300' : 'bg-white/[0.06] border-white/15 text-white/70'}`}>
              <ShieldCheck size={14} /> {user?.is_verified ? 'Verified' : 'Unverified'}
            </span>
          </div>
        </div>

        {!user?.is_verified && (
          <div className="flex flex-col gap-4 rounded-2xl border border-amber-400/30 bg-amber-500/10 backdrop-blur-xl p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-amber-200">Verify your account</p>
              <p className="text-sm text-amber-100/70">Verification unlocks borrow & rent requests across the marketplace.</p>
            </div>
            <Link to="/verify" className="rounded-xl bg-amber-400 px-5 py-2.5 text-center font-semibold text-slate-950 text-sm hover:opacity-95 transition">
              Verify now
            </Link>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Active Listings', val: listings.length, icon: <List size={20} />, color: 'from-blue-500 to-cyan-400' },
            { label: 'Completed Exchanges', val: user?.completed_transactions || 0, icon: <Star size={20} />, color: 'from-emerald-500 to-teal-400' },
            { label: 'Average Rating', val: user?.average_rating?.toFixed(1) || '0.0', icon: <Star size={20} />, color: 'from-amber-400 to-orange-500' },
            { label: 'Status', val: user?.is_verified ? 'Verified' : 'Pending', icon: <ShieldCheck size={20} />, color: 'from-violet-500 to-fuchsia-400' },
          ].map((s) => (
            <TiltCard key={s.label} intensity={6} className="rounded-2xl">
              <div className="p-6 rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/10 shadow-xl h-full">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-white mb-4 shadow-lg`}>{s.icon}</div>
                <p className="text-xs uppercase tracking-wider text-white/50">{s.label}</p>
                <h3 className="text-2xl font-semibold text-white mt-1">{s.val}</h3>
              </div>
            </TiltCard>
          ))}
        </div>

        <div className="rounded-3xl bg-slate-900/65 backdrop-blur-2xl border border-white/10 overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <h3 className="text-lg font-semibold">Your Listings</h3>
            <Link to="/marketplace" className="text-xs font-semibold text-amber-300 hover:underline flex items-center gap-1">
              Explore Marketplace <ArrowRight size={13} />
            </Link>
          </div>
          <div className="p-6">
            {listings.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-white/[0.06] rounded-2xl flex items-center justify-center mx-auto mb-4 animate-float">
                  <List size={28} className="text-amber-300" />
                </div>
                <p className="text-white/60 text-sm">You haven’t listed any items yet.</p>
                <Link to="/listings/create" className="mt-4 inline-flex items-center gap-1.5 text-amber-300 font-semibold text-sm hover:underline">
                  <Plus size={16} /> Create your first listing
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {listings.map((l: any) => {
                  const src = imageUrl(l.primary_image);
                  return (
                    <div key={l.id} className="border border-white/10 rounded-2xl p-3 bg-white/[0.04] hover:border-amber-400/35 transition flex flex-col">
                      <Link to={`/listings/${l.id}`} className="block h-36 bg-slate-800 rounded-xl overflow-hidden mb-3">
                        {src ? (
                          <img src={src} alt={l.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-white/25"><List size={24} /></div>
                        )}
                      </Link>
                      <Link to={`/listings/${l.id}`} className="font-semibold text-white text-sm hover:text-amber-300 line-clamp-1">{l.title}</Link>
                      <p className="text-white/50 text-xs mt-0.5 mb-3">{l.price === 0 ? 'Free' : `₹${l.price}`} • {l.condition}</p>
                      <div className="mt-auto flex gap-2">
                        <Link to={`/listings/${l.id}/edit`} className="flex-1 py-1.5 text-xs font-medium text-white/85 bg-white/[0.06] hover:bg-white/15 border border-white/10 rounded-lg flex items-center justify-center gap-1 transition">
                          <Edit2 size={12} /> Edit
                        </Link>
                        <button onClick={() => handleDelete(l.id)} disabled={deleting === l.id} className="flex-1 py-1.5 text-xs font-medium text-red-300 bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-400/25 rounded-lg flex items-center justify-center gap-1 transition disabled:opacity-50">
                          <Trash2 size={12} /> {deleting === l.id ? 'Deleting…' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete this listing?"
        description="This item will be removed from your Dashboard and the Marketplace."
        confirmLabel="Yes, delete"
        loading={deleteTarget !== null && deleting === deleteTarget}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
