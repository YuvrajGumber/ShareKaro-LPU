import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { categoryAPI, listingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Image, X, ArrowLeft, Upload, Sparkles } from 'lucide-react';

const LPU_CAMPUS_BG = 'https://www.collegebatch.com/static/clg-gallery/lpu-jalandhar-360559.webp';

export default function CreateListing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;
  const [cats, setCats] = useState<any[]>([]);
  const [f, setF] = useState({t:'',d:'',c:'',p:'',sd:'',cond:'good',hb:''});
  const [imgs, setImgs] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [load, setLoad] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    categoryAPI.list()
      .then(r => setCats(r.data))
      .catch(() => setErr('Unable to load categories. Make sure the backend server is running on port 8000.'));
    if (isEdit && id) {
      listingAPI.get(Number(id))
        .then(r => {
          const l = r.data;
          setF({t: l.title, d: l.description, c: String(l.category_id), p: String(l.price), sd: String(l.security_deposit), cond: l.condition, hb: l.hostel_block || ''});
        })
        .catch(() => setErr('Unable to load listing.'));
    }
  }, [isEdit, id]);

  useEffect(() => {
    const urls = imgs.map(file => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach(u => URL.revokeObjectURL(u));
  }, [imgs]);

  const onImg = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length) {
      setImgs(p => [...p, ...selected]);
    }
  };

  const removeImg = (idx: number) => {
    setImgs(p => p.filter((_, i) => i !== idx));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setLoad(true);
    try {
      const fd = new FormData();
      fd.append('title', f.t);
      fd.append('description', f.d);
      fd.append('category_id', f.c);
      fd.append('price', f.p || '0');
      fd.append('security_deposit', f.sd || '0');
      fd.append('condition', f.cond);
      if (f.hb) fd.append('hostel_block', f.hb);
      if (isEdit && id) {
        await listingAPI.update(Number(id), {
          title: f.t,
          description: f.d,
          category_id: Number(f.c),
          price: Number(f.p) || 0,
          security_deposit: Number(f.sd) || 0,
          condition: f.cond,
          hostel_block: f.hb || undefined,
        });
      } else {
        imgs.forEach(i => fd.append('files', i));
        await listingAPI.create(fd);
      }
      navigate('/marketplace');
    } catch (e: any) { setErr(e.response?.data?.detail || `Unable to ${isEdit ? 'update' : 'create'} the listing.`); }
    finally { setLoad(false); }
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div
      className="min-h-screen relative py-10 px-4 bg-cover bg-center bg-fixed"
      style={{ backgroundImage: `url(${LPU_CAMPUS_BG})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/75 via-slate-900/60 to-slate-900/80 backdrop-blur-[2px]" />

      <div className="relative z-10 max-w-2xl mx-auto">
        <div className="mb-6">
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-white/80 hover:text-white mb-4 transition"
          >
            <ArrowLeft size={16} /> Back to Marketplace
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-yellow-300 mb-3 block w-fit">
            <Sparkles size={13} /> {isEdit ? 'Edit Listing' : 'Share with LPU'}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white drop-shadow-md">
            {isEdit ? 'Edit your listing' : 'List an item'}
          </h1>
          <p className="text-white/80 mt-1">
            {isEdit ? 'Update your item details below.' : 'Help another student borrow what they need on campus.'}
          </p>
        </div>

        {err && (
          <div className="bg-red-500/90 backdrop-blur text-white px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2 shadow-lg">
            <Image size={16} /> {err}
          </div>
        )}

        <form onSubmit={onSubmit} className="bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-2xl border border-white/40 shadow-2xl space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Title</label>
            <input type="text" value={f.t} onChange={e => setF({...f, t: e.target.value})} placeholder="e.g. Calculus Textbook" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition bg-white" required />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Description</label>
            <textarea value={f.d} onChange={e => setF({...f, d: e.target.value})} placeholder="Describe the item, edition, or pickup details..." rows={4} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition bg-white" required />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Category</label>
              <select value={f.c} onChange={e => setF({...f, c: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white transition" required>
                <option value="">Select category</option>
                {cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Condition</label>
              <select value={f.cond} onChange={e => setF({...f, cond: e.target.value})} className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white transition">
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="excellent">Excellent</option>
                <option value="new">Like New</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Price (₹)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-gray-400 font-medium">₹</span>
                <input type="number" inputMode="decimal" min="0" value={f.p} onChange={e => setF({...f, p: e.target.value})} placeholder="0 for free" className="number-input w-full pl-8 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition bg-white" />
              </div>
              <p className="text-xs text-gray-500 mt-1">0 = free borrowing.</p>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Security Deposit (₹)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-3.5 text-gray-400 font-medium">₹</span>
                <input type="number" inputMode="decimal" min="0" value={f.sd} onChange={e => setF({...f, sd: e.target.value})} placeholder="0 if none" className="number-input w-full pl-8 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition bg-white" />
              </div>
              <p className="text-xs text-gray-500 mt-1">Optional refundable deposit.</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-2">Hostel / Block</label>
            <input type="text" value={f.hb} onChange={e => setF({...f, hb: e.target.value})} placeholder="e.g. BH-1, Block A, Apartment 34" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition bg-white" />
          </div>

          {!isEdit && (
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">Images</label>
              <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-500 hover:bg-primary-50/40 transition cursor-pointer">
                <Upload size={26} className="text-primary-600 mb-2" />
                <span className="text-sm font-medium text-gray-700">Click to upload item photos</span>
                <span className="text-xs text-gray-500 mt-1">PNG, JPG, WEBP ({imgs.length} selected)</span>
                <input type="file" accept="image/*" multiple onChange={onImg} className="hidden" />
              </label>

              {previews.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
                  {previews.map((src, idx) => (
                    <div key={src} className="relative group rounded-xl overflow-hidden border border-gray-200 aspect-square bg-gray-100">
                      <img src={src} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImg(idx)}
                        className="absolute top-1.5 right-1.5 p-1 bg-black/70 text-white rounded-full opacity-90 hover:bg-red-600 transition"
                        title="Remove image"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={load}
            className="w-full bg-primary-600 text-white py-4 rounded-xl font-bold hover:bg-primary-700 hover:shadow-lg hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 transition flex items-center justify-center gap-2 shadow-md"
          >
            <Plus size={20} /> {load ? (isEdit ? 'Updating...' : 'Creating...') : (isEdit ? 'Update Listing' : 'Publish Listing')}
          </button>
        </form>
      </div>
    </div>
  );
}
