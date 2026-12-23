import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { listingAPI, transactionAPI, messageAPI, imageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import AnimatedBackdrop from '../components/AnimatedBackdrop';
import TiltCard from '../components/TiltCard';
import ConfirmModal from '../components/ConfirmModal';
import { List, MessageCircle, ArrowLeft, Trash2, Edit2, MapPin, Shield, AlertCircle, Star } from 'lucide-react';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<any>(null);
  const [activeImg, setActiveImg] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [msgLoading, setMsgLoading] = useState(false);
  const [reqLoading, setReqLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    listingAPI
      .get(Number(id))
      .then((r) => {
        setListing(r.data);
        const firstImg = r.data.primary_image || r.data.images?.[0]?.image_url || '';
        setActiveImg(firstImg);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const requestTransaction = async () => {
    if (!user) return navigate('/login');
    setError('');
    setReqLoading(true);
    try {
      await transactionAPI.create({ listing_id: listing.id });
      navigate('/transactions');
    } catch (err: any) {
      if (err.response?.status === 403 && /not verified/i.test(err.response?.data?.detail || '')) {
        navigate('/verify');
        return;
      }
      setError(err.response?.data?.detail || 'Request failed. Please try again.');
    } finally {
      setReqLoading(false);
    }
  };

  const messageOwner = async () => {
    if (!user) return navigate('/login');
    setError('');
    setMsgLoading(true);
    try {
      const res = await messageAPI.createConversation(listing.owner_id, listing.id, listing.title);
      navigate(`/messages?conv=${res.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Could not start conversation. Make sure the backend is running.');
    } finally {
      setMsgLoading(false);
    }
  };

  const handleDelete = () => setConfirmOpen(true);

  const confirmDelete = async () => {
    setError('');
    setDeleting(true);
    try {
      await listingAPI.delete(Number(id));
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to delete listing.');
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] relative flex items-center justify-center text-white">
        <AnimatedBackdrop variant="aurora" />
        <div className="relative z-10 w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!listing) {
    return (
      <div className="min-h-[calc(100vh-4rem)] relative flex flex-col items-center justify-center gap-4 text-white">
        <AnimatedBackdrop variant="aurora" />
        <div className="relative z-10 text-center p-8 rounded-3xl bg-slate-900/70 backdrop-blur-xl border border-white/10">
          <List size={48} className="text-white/30 mx-auto mb-3" />
          <p className="font-semibold text-lg mb-3">Listing not found or was deleted.</p>
          <Link to="/marketplace" className="text-amber-300 font-semibold hover:underline">Back to Marketplace</Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === listing.owner_id;
  const allImages: string[] = [];
  if (listing.images?.length) {
    listing.images.forEach((im: any) => allImages.push(im.image_url));
  } else if (listing.primary_image) {
    allImages.push(listing.primary_image);
  }
  const displaySrc = imageUrl(activeImg || allImages[0]);

  return (
    <div className="min-h-[calc(100vh-4rem)] relative text-white p-4 sm:p-8">
      <AnimatedBackdrop variant="aurora" />

      <div className="relative z-10 max-w-6xl mx-auto animate-slide-up">
        <nav className="mb-6 flex gap-2 items-center text-sm">
          <Link to="/marketplace" className="text-white/60 hover:text-amber-300 flex items-center gap-1.5 font-medium transition">
            <ArrowLeft size={16} /> Back to Marketplace
          </Link>
          <span className="text-white/25">/</span>
          <span className="text-white font-medium truncate">{listing.title}</span>
        </nav>

        {error && (
          <div className="mb-6 bg-red-500/15 border border-red-400/30 text-red-200 px-4 py-3 rounded-2xl text-sm flex items-center gap-2">
            <AlertCircle size={18} className="flex-shrink-0" /> {error}
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* 3D Image Gallery */}
          <div className="space-y-3">
            <TiltCard intensity={5} className="rounded-3xl">
              <div className="h-80 sm:h-[420px] bg-slate-900/70 backdrop-blur-xl rounded-3xl overflow-hidden relative shadow-2xl border border-white/15">
                {displaySrc ? (
                  <img
                    src={displaySrc}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                    onError={(e: any) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white/25 gap-2">
                    <List size={52} />
                    <span className="text-sm">No image uploaded</span>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                {listing.price === 0 && (
                  <div className="absolute top-4 left-4 bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                    Free Borrowing
                  </div>
                )}
              </div>
            </TiltCard>

            {allImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-1">
                {allImages.map((imgPath) => (
                  <button
                    key={imgPath}
                    type="button"
                    onClick={() => setActiveImg(imgPath)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 flex-shrink-0 transition ${
                      activeImg === imgPath ? 'border-amber-400 scale-105 shadow-lg' : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={imageUrl(imgPath)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Dark-Glass Details Card */}
          <div className="bg-slate-900/70 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/15 space-y-6">
            <div>
              <h1 className="text-3xl font-semibold text-white tracking-tight">{listing.title}</h1>
              <p className="text-white/65 mt-3 leading-relaxed text-sm sm:text-base">{listing.description}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-amber-400/10 p-4 rounded-2xl border border-amber-400/25">
                <p className="text-[10px] text-amber-300 uppercase font-semibold tracking-wider">Price</p>
                <p className="text-xl font-semibold text-white mt-0.5">{listing.price === 0 ? 'Free' : `₹${listing.price}`}</p>
              </div>
              <div className="bg-white/[0.05] p-4 rounded-2xl border border-white/10">
                <p className="text-[10px] text-white/50 uppercase font-semibold tracking-wider">Condition</p>
                <p className="text-lg font-semibold text-white capitalize mt-0.5">{listing.condition}</p>
              </div>
              <div className="bg-white/[0.05] p-4 rounded-2xl border border-white/10">
                <p className="text-[10px] text-white/50 uppercase font-semibold tracking-wider">Deposit</p>
                <p className="text-lg font-semibold text-white mt-0.5">{listing.security_deposit === 0 ? 'None' : `₹${listing.security_deposit}`}</p>
              </div>
            </div>

            <div className="bg-white/[0.05] p-4 rounded-2xl border border-white/10 flex items-center gap-3">
              <MapPin size={18} className="text-amber-300 flex-shrink-0" />
              <div>
                <p className="text-[10px] text-white/50 uppercase font-semibold tracking-wider">Pickup Location / Block</p>
                <p className="text-white font-medium text-sm">{listing.hostel_block || 'Coordinate via chat'}</p>
              </div>
            </div>

            <div className="bg-white/[0.05] p-4 rounded-2xl border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-500 to-amber-400 text-white font-bold flex items-center justify-center shadow">
                  {listing.owner_name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <div>
                  <p className="text-[10px] text-white/50 uppercase font-semibold tracking-wider">Listed by</p>
                  <p className="text-white font-semibold">{listing.owner_name || 'Campus Member'}</p>
                </div>
              </div>
              {listing.owner_rating > 0 && (
                <div className="flex items-center gap-1 bg-amber-400/15 text-amber-300 px-3 py-1.5 rounded-full text-sm font-semibold border border-amber-400/25">
                  <Star size={14} className="fill-amber-300 text-amber-300" /> {listing.owner_rating.toFixed(1)}
                </div>
              )}
            </div>

            {!isOwner ? (
              <div className="space-y-3 pt-1">
                <button
                  onClick={requestTransaction}
                  disabled={!listing.is_available || reqLoading}
                  className={`w-full py-4 rounded-2xl font-semibold transition shadow-lg flex items-center justify-center gap-2 ${
                    !listing.is_available
                      ? 'bg-white/10 text-white/40 cursor-not-allowed shadow-none'
                      : 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 hover:scale-[1.01] hover:shadow-amber-500/30 disabled:opacity-60'
                  }`}
                >
                  {reqLoading ? 'Sending request…' : !listing.is_available ? 'Currently unavailable' : !user ? 'Log in to request' : listing.price === 0 ? 'Request to Borrow' : 'Request to Rent'}
                </button>
                <button
                  onClick={messageOwner}
                  disabled={msgLoading}
                  className="w-full py-3.5 rounded-2xl font-semibold border border-white/20 bg-white/[0.06] text-white hover:bg-white/15 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <MessageCircle size={18} />
                  {msgLoading ? 'Opening chat…' : user ? 'Message Owner' : 'Log in to Message Owner'}
                </button>
                <p className="text-xs text-center text-white/45 flex items-center justify-center gap-1">
                  <Shield size={12} /> Sending a request also notifies & messages the owner automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div className="p-4 bg-amber-400/10 border border-amber-400/25 rounded-2xl text-sm text-amber-200">
                  This is your listing. Check <Link to="/transactions" className="font-semibold underline">Transactions</Link> to manage incoming requests.
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Link to={`/listings/${listing.id}/edit`} className="w-full py-3.5 rounded-2xl border border-white/15 bg-white/[0.06] text-white font-semibold hover:bg-white/15 transition flex items-center justify-center gap-2">
                    <Edit2 size={16} /> Edit Listing
                  </Link>
                  <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="w-full py-3.5 rounded-2xl border border-red-400/30 bg-red-500/15 text-red-300 font-semibold hover:bg-red-500 hover:text-white transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {deleting ? <div className="w-4 h-4 border-2 border-current rounded-full animate-spin" /> : <Trash2 size={16} />}
                    Delete Listing
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <ConfirmModal
        open={confirmOpen}
        title="Delete this listing?"
        description="This item will be removed from the Marketplace and your Dashboard."
        confirmLabel="Yes, delete"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
