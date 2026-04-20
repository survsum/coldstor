'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Login failed'); setLoading(false); return; }
      window.location.href = '/admin/dashboard';
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6"
      style={{ background: 'var(--bg-primary)' }}>
      <motion.div initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }}
        transition={{ duration:0.5 }} className="w-full max-w-sm">

        <div className="text-center mb-10">
          <div className="w-16 h-16 rounded-2xl overflow-hidden mx-auto mb-4 shadow-lg ring-2 ring-[var(--border)]">
            <img src="/cold-dog-logo.png" alt="Cold Dog" className="w-full h-full object-cover"/>
          </div>
          <h1 className="text-xl font-bold tracking-widest" style={{ color:'var(--text-primary)', fontFamily:'var(--font-display)' }}>
            COLD DOG
          </h1>
          <p className="text-sm mt-1" style={{ color:'var(--text-muted)' }}>Admin Panel</p>
        </div>

        <div className="p-7 rounded-3xl" style={{ background:'var(--bg-card)', border:'1px solid var(--border)' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background:'var(--accent)', }}>
              <Lock size={15} className="text-white"/>
            </div>
            <div>
              <h2 className="font-bold text-[14px]" style={{ color:'var(--text-primary)' }}>Sign In</h2>
              <p className="text-[11px]" style={{ color:'var(--text-muted)' }}>Admin access only</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ background:'var(--accent-light)', border:'1px solid rgba(230,48,48,0.2)', color:'var(--accent)' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider block mb-1.5" style={{ color:'var(--text-muted)' }}>
                Email
              </label>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
                placeholder="your@email.com" required autoComplete="email"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)', color:'var(--text-primary)' }}
                onFocus={e=>(e.target.style.borderColor='var(--cold-blue)')}
                onBlur={e=>(e.target.style.borderColor='var(--border)')}
              />
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider block mb-1.5" style={{ color:'var(--text-muted)' }}>
                Password
              </label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={password}
                  onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"
                  className="w-full px-4 py-3 pr-11 rounded-xl text-sm outline-none transition-all"
                  style={{ background:'var(--bg-secondary)', border:'1px solid var(--border)', color:'var(--text-primary)' }}
                  onFocus={e=>(e.target.style.borderColor='var(--cold-blue)')}
                  onBlur={e=>(e.target.style.borderColor='var(--border)')}
                />
                <button type="button" onClick={()=>setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color:'var(--text-muted)' }}>
                  {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>

            <motion.button type="submit" disabled={loading} whileTap={{ scale:0.97 }}
              className="w-full py-3.5 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              style={{ background:'#e63030' }}>
              {loading
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Signing in…</>
                : 'Sign In'
              }
            </motion.button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
