import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BadgeCheck, ShieldCheck } from 'lucide-react';
import { authAPI, verificationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function VerifyAccount() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    setError('');
    setLoading(true);
    try {
      await verificationAPI.submit({});
      const profile = await authAPI.getMe();
      setUser(profile.data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Unable to verify your account. Ensure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  if (user?.is_verified) {
    return <div className="min-h-screen bg-gray-50 p-6"><div className="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm"><BadgeCheck className="mx-auto mb-4 text-green-600" size={48} /><h1 className="text-2xl font-bold">Your account is verified</h1><Link to="/dashboard" className="mt-6 inline-block text-primary-600 font-semibold">Back to dashboard</Link></div></div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-orange-50 px-4 py-16">
      <div className="mx-auto max-w-lg rounded-3xl border border-white bg-white p-8 shadow-xl shadow-primary-100/60 sm:p-10">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white"><ShieldCheck size={30} /></div>
        <p className="text-sm font-semibold uppercase tracking-wider text-primary-600">LPU student verification</p>
        <h1 className="mt-2 text-3xl font-bold text-gray-900">Verify your campus account</h1>
        <p className="mt-3 leading-relaxed text-gray-600">Confirm the LPU email and registration number you supplied at sign-up. This enables requests, rentals, and secure handovers.</p>
        <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm"><p><span className="text-gray-500">LPU email:</span> <strong>{user?.email}</strong></p><p className="mt-2"><span className="text-gray-500">Registration number:</span> <strong>{user?.student_id || 'Not provided'}</strong></p></div>
        {error && <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button onClick={verify} disabled={loading || !user?.student_id} className="mt-6 w-full rounded-xl bg-primary-600 py-3.5 font-semibold text-white shadow-lg shadow-primary-200 transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50">{loading ? 'Verifying…' : 'Verify LPU account'}</button>
        <p className="mt-4 text-center text-xs text-gray-500">Demo verification for this local project. Production verification should use LPU SSO or email OTP.</p>
      </div>
    </div>
  );
}
