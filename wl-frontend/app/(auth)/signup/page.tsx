'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api('/auth/signup', { method: 'POST', body: JSON.stringify({ email, password }) });
      window.location.href = '/';
    } catch (err: any) {
      setError(err.message || 'Failed to sign up');
    }
  }

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-2xl shadow">
      <h2 className="text-xl font-semibold mb-4">Create an account</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="w-full border p-2 rounded" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
        <input className="w-full border p-2 rounded" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password (min 8 chars)" />
        {error && <div className="text-sm text-red-600">{error}</div>}
        <button className="w-full bg-blue-600 text-white rounded py-2">Sign Up</button>
      </form>
      <div className="text-sm mt-3">Have an account? <a className="underline" href="/login">Log in</a></div>
    </div>
  );
}
