'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Clapperboard, Eye, EyeOff, LockKeyhole } from 'lucide-react';

export default function AdminLogin() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not sign in.');
      router.replace('/dbadmin');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-orbit orbit-one" /><div className="login-orbit orbit-two" />
      <div className="login-card">
        <a className="login-brand" href="/"><span className="brand-mark"><Clapperboard size={22} /></span> APLEX <b>MOVIES</b></a>
        <div className="login-icon"><LockKeyhole size={23} /></div>
        <span className="eyebrow">PRIVATE ACCESS</span>
        <h1>Welcome back.</h1>
        <p className="login-subtitle">Sign in to manage your movie library.</p>
        <form onSubmit={handleSubmit} className="login-form">
          <label>Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Enter admin username" required /></label>
          <label>Password<span className="password-field"><input autoComplete="current-password" type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
          {error && <div className="form-error">{error}</div>}
          <button className="button button-primary login-submit" disabled={busy}>{busy ? 'Signing in...' : 'Sign in to dashboard'} <ArrowRight size={17} /></button>
        </form>
        <a className="login-back" href="/">← Back to website</a>
      </div>
      <div className="login-bottom">APLEX MOVIES <span>•</span> ADMIN CONSOLE</div>
    </main>
  );
}
