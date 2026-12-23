import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User as UserIcon, AlertCircle } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({email:'',password:'',full_name:'',student_id:'',department:'',course:'',hostel_block:'',phone:''});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        email: form.email.trim(),
        student_id: form.student_id.trim() || undefined,
        department: form.department.trim() || undefined,
        course: form.course.trim() || undefined,
        hostel_block: form.hostel_block.trim() || undefined,
        phone: form.phone.trim() || undefined,
      };
      await authAPI.register(payload);
      const tokenResponse = await authAPI.login({ email: payload.email, password: form.password });
      localStorage.setItem('token', tokenResponse.data.access_token);
      const profileResponse = await authAPI.getMe();
      login(tokenResponse.data.access_token, profileResponse.data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Unable to reach the server. Start the backend at http://localhost:8000 and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative bg-cover bg-center"
      style={{
        backgroundImage: `url('https://www.collegebatch.com/static/clg-gallery/lpu-jalandhar-360559.webp')`,
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/75 via-slate-900/65 to-primary-900/70 backdrop-blur-[2px]" />
      <div className="max-w-md w-full bg-white/95 backdrop-blur-xl p-8 sm:p-10 rounded-3xl shadow-2xl border border-white/50 relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-3xl animate-float">🎓</span>
            <div className="text-left">
              <span className="block text-[10px] font-bold tracking-widest text-primary-600 uppercase">Campus & Beyond</span>
              <span className="block text-xl font-black text-gray-900 leading-none">ShareKaro</span>
            </div>
          </div>
          <div className="bg-gradient-to-br from-primary-500 to-primary-700 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-500/30"><UserIcon size={26} className="text-white" /></div>
          <h2 className="text-2xl font-extrabold text-gray-900">Create Account</h2>
          <p className="text-gray-500 text-sm mt-1">Sign up with any personal or university email</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm flex items-center gap-2">
            <AlertCircle size={16} className="flex-shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
            <div className="relative">
              <UserIcon size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input type="text" value={form.full_name} onChange={(e) => setForm({...form, full_name: e.target.value})} placeholder="Rahul Sharma" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="you@gmail.com" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition" required />
            </div>
            <p className="text-xs text-gray-400 mt-1">Personal emails (Gmail, Outlook, etc.) or campus emails are welcome</p>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Registration / Student ID <span className="text-gray-400 font-normal">(optional)</span></label>
            <input type="text" value={form.student_id} onChange={(e) => setForm({...form, student_id: e.target.value})} placeholder="e.g. 12345678" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input type="password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} placeholder="Minimum 6 characters" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition" required minLength={6} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Department <span className="text-gray-400 font-normal">(optional)</span></label>
            <input type="text" value={form.department} onChange={(e) => setForm({...form, department: e.target.value})} placeholder="Computer Science" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Course</label>
              <input type="text" value={form.course} onChange={(e) => setForm({...form, course: e.target.value})} placeholder="B.Tech CSE" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Hostel / Block</label>
              <input type="text" value={form.hostel_block} onChange={(e) => setForm({...form, hostel_block: e.target.value})} placeholder="Block A" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-primary-600 to-orange-600 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-primary-500/30 hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-50 transition">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
