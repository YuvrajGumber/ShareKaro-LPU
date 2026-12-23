import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transactionAPI, reviewAPI, messageAPI } from '../services/api';
import AnimatedBackdrop from '../components/AnimatedBackdrop';
import { List, Star, MessageCircle, ChevronDown, ChevronUp, ArrowLeftRight, Sparkles } from 'lucide-react';

const STATUS_BADGE: Record<string, string> = {
  requested:   'bg-blue-500/20 text-blue-300 border-blue-400/30',
  negotiating: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
  agreed:      'bg-indigo-500/20 text-indigo-300 border-indigo-400/30',
  handed_over: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
  received:    'bg-orange-500/20 text-orange-300 border-orange-400/30',
  returned:    'bg-teal-500/20 text-teal-300 border-teal-400/30',
  completed:   'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
  cancelled:   'bg-red-500/20 text-red-300 border-red-400/30',
};

const NEXT_ACTIONS: Record<string, { label: string; nextStatus: string; forOwner: boolean; forBorrower: boolean }[]> = {
  requested: [
    { label: 'Accept Request', nextStatus: 'agreed', forOwner: true, forBorrower: false },
    { label: 'Cancel', nextStatus: 'cancelled', forOwner: true, forBorrower: true },
  ],
  agreed: [
    { label: 'Confirm Handover', nextStatus: 'handed_over', forOwner: true, forBorrower: false },
    { label: 'Cancel', nextStatus: 'cancelled', forOwner: true, forBorrower: true },
  ],
  handed_over: [
    { label: 'Confirm Receipt', nextStatus: 'received', forOwner: false, forBorrower: true },
  ],
  received: [
    { label: 'Mark as Returned', nextStatus: 'returned', forOwner: false, forBorrower: true },
  ],
  returned: [
    { label: 'Complete Transaction', nextStatus: 'completed', forOwner: true, forBorrower: false },
  ],
};

function RatingModal({ tx, currentUserId, onDone, onClose }: { tx: any; currentUserId: number; onDone: () => void; onClose: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const revieweeId = tx.borrower_id === currentUserId ? tx.owner_id : tx.borrower_id;

  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      await reviewAPI.create({ transaction_id: tx.id, reviewee_id: revieweeId, rating, comment: comment.trim() || undefined });
      onDone();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/15 rounded-3xl shadow-2xl max-w-md w-full p-6 text-white">
        <h3 className="text-lg font-semibold mb-1">Leave a Rating</h3>
        <p className="text-white/55 text-sm mb-5">Rate the exchange for "{tx.listing_title || `Listing #${tx.listing_id}`}"</p>
        <div className="flex gap-2 mb-5 justify-center">
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} onClick={() => setRating(s)} className={`text-3xl transition hover:scale-110 ${s <= rating ? 'text-amber-400' : 'text-white/20'}`}>★</button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional feedback on communication and item condition…"
          rows={3}
          className="w-full bg-white/[0.06] border border-white/15 rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:border-amber-400 outline-none resize-none mb-4"
        />
        {error && <p className="text-red-300 text-sm mb-3">{error}</p>}
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 border border-white/15 rounded-xl text-white/80 hover:bg-white/10 transition text-sm font-medium">Skip</button>
          <button onClick={submit} disabled={loading} className="flex-1 py-2.5 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 rounded-xl font-semibold text-sm disabled:opacity-50">
            {loading ? 'Submitting…' : 'Submit Rating'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Transactions() {
  const { user } = useAuth();
  const [txs, setTxs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [ratingTx, setRatingTx] = useState<any>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try { setTxs((await transactionAPI.list()).data); } catch {}
    setLoading(false);
  };

  const updateStatus = async (txId: number, nextStatus: string) => {
    setActionLoading(txId);
    try {
      await transactionAPI.update(txId, { status: nextStatus });
      await load();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const openChat = async (tx: any) => {
    const otherId = tx.borrower_id === user?.id ? tx.owner_id : tx.borrower_id;
    try {
      const res = await messageAPI.createConversation(otherId, tx.listing_id, tx.listing_title);
      window.location.href = `/messages?conv=${res.data.id}`;
    } catch {}
  };

  if (!user) return <div className="text-center py-20 text-white">Please log in.</div>;

  const incoming = txs.filter((t) => t.owner_id === user.id && t.status !== 'completed' && t.status !== 'cancelled');
  const outgoing = txs.filter((t) => t.borrower_id === user.id);

  return (
    <div className="min-h-[calc(100vh-4rem)] relative text-white p-4 sm:p-6 lg:p-8">
      <AnimatedBackdrop variant="warm" />

      <div className="relative z-10 max-w-4xl mx-auto space-y-8 animate-slide-up">
        <div className="rounded-3xl bg-slate-900/65 backdrop-blur-2xl border border-white/10 p-6 sm:p-8 shadow-2xl">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-300 mb-2">
            <Sparkles size={12} /> Exchange Pipeline
          </span>
          <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-3">
            <ArrowLeftRight className="text-amber-300" size={26} /> Transactions
          </h1>
          <p className="text-white/55 text-sm mt-1">Track borrow requests, confirm handovers, and leave verified ratings.</p>
        </div>

        {incoming.length > 0 && (
          <section>
            <h2 className="text-base font-semibold text-white/90 mb-3 flex items-center gap-2">
              Incoming Requests
              <span className="bg-amber-400 text-slate-950 text-[11px] font-bold rounded-full px-2 py-0.5">{incoming.length}</span>
            </h2>
            <div className="space-y-3">
              {incoming.map((t) => (
                <TxCard key={t.id} t={t} user={user} expanded={expanded === t.id} onToggle={() => setExpanded(expanded === t.id ? null : t.id)} onAction={updateStatus} onChat={openChat} onRate={() => setRatingTx(t)} actionLoading={actionLoading === t.id} />
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="text-base font-semibold text-white/90 mb-3">My Requests</h2>
          {loading && <div className="h-24 rounded-2xl bg-white/[0.06] animate-pulse" />}
          {!loading && outgoing.length === 0 && (
            <div className="rounded-3xl bg-slate-900/60 backdrop-blur-xl border border-white/10 p-12 text-center">
              <div className="w-16 h-16 bg-white/[0.06] rounded-2xl flex items-center justify-center mx-auto mb-4 animate-float">
                <List size={28} className="text-amber-300" />
              </div>
              <p className="text-white/70 font-medium">No requests yet.</p>
              <Link to="/marketplace" className="mt-3 inline-block text-amber-300 font-medium hover:underline text-sm">Browse Marketplace →</Link>
            </div>
          )}
          <div className="space-y-3">
            {outgoing.map((t) => (
              <TxCard key={t.id} t={t} user={user} expanded={expanded === t.id} onToggle={() => setExpanded(expanded === t.id ? null : t.id)} onAction={updateStatus} onChat={openChat} onRate={() => setRatingTx(t)} actionLoading={actionLoading === t.id} />
            ))}
          </div>
        </section>
      </div>

      {ratingTx && <RatingModal tx={ratingTx} currentUserId={user.id} onDone={() => { setRatingTx(null); load(); }} onClose={() => setRatingTx(null)} />}
    </div>
  );
}

function TxCard({ t, user, expanded, onToggle, onAction, onChat, onRate, actionLoading }: any) {
  const isOwner = t.owner_id === user.id;
  const actions = (NEXT_ACTIONS[t.status] || []).filter((a) => (isOwner ? a.forOwner : a.forBorrower));
  const badgeCls = STATUS_BADGE[t.status] || 'bg-white/10 text-white/70 border-white/15';
  const canRate = t.status === 'completed';

  return (
    <div className="rounded-2xl bg-slate-900/65 backdrop-blur-xl border border-white/10 hover:border-amber-400/35 overflow-hidden transition shadow-xl">
      <div className="p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:bg-white/[0.03] transition" onClick={onToggle}>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-white text-sm sm:text-base truncate">{t.listing_title || `Listing #${t.listing_id}`}</p>
          <p className="text-xs text-white/50 mt-0.5">
            {isOwner ? `Borrower: ${t.borrower_name || `#${t.borrower_id}`}` : `Owner: ${t.owner_name || `#${t.owner_id}`}`}
            {' · '}₹{t.agreed_price}
            {t.security_deposit > 0 ? ` + ₹${t.security_deposit} deposit` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border capitalize ${badgeCls}`}>
            {t.status.replace('_', ' ')}
          </span>
          {expanded ? <ChevronUp size={16} className="text-white/50" /> : <ChevronDown size={16} className="text-white/50" />}
        </div>
      </div>

      {expanded && (
        <div className="border-t border-white/10 p-4 sm:p-5 bg-white/[0.02] space-y-4">
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {actions.map((a) => (
                <button
                  key={a.nextStatus}
                  onClick={() => onAction(t.id, a.nextStatus)}
                  disabled={actionLoading}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition disabled:opacity-50 ${
                    a.nextStatus === 'cancelled'
                      ? 'border border-red-400/30 bg-red-500/10 text-red-300 hover:bg-red-500 hover:text-white'
                      : 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:opacity-95'
                  }`}
                >
                  {actionLoading ? 'Updating…' : a.label}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2 flex-wrap">
            <button onClick={() => onChat(t)} className="flex items-center gap-2 px-4 py-2 bg-white/[0.06] border border-white/15 rounded-xl text-xs text-white font-medium hover:bg-white/15 transition">
              <MessageCircle size={14} /> Open Chat
            </button>
            {canRate && (
              <button onClick={onRate} className="flex items-center gap-2 px-4 py-2 bg-amber-400/15 border border-amber-400/30 text-amber-300 rounded-xl text-xs font-medium hover:bg-amber-400/25 transition">
                <Star size={14} /> Rate Exchange
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
