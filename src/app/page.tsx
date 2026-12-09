'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { signUp, signIn, checkUsernameAvailable } from '@/lib/auth';
import { isValidUsername, isValidGmail, isValidPassword } from '@/lib/utils';
import { redirect } from 'next/navigation';

function Page() {
  const { user, loading, firebaseReady } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [loadingBtn, setLoadingBtn] = useState<'login' | 'signup' | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [checkingUser, setCheckingUser] = useState(false);
  const [userAvailable, setUserAvailable] = useState<boolean | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  if (loading && !firebaseReady) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[hsl(var(--accent))]/10 flex items-center justify-center text-3xl">
            🔥
          </div>
          <h1 className="text-2xl font-bold mb-2">Connect Firebase</h1>
          <p className="text-[hsl(var(--text-muted))] mb-4">Add your Firebase config to <code className="px-1.5 py-0.5 rounded bg-[hsl(var(--bg))] text-xs">.env.local</code> to get started.</p>
          <div className="text-left bg-[hsl(var(--bg))] rounded-xl p-4 border border-[hsl(var(--border))] text-xs font-mono space-y-1">
            <p><span className="text-[hsl(var(--accent))]">#</span> .env.local</p>
            <p>NEXT_PUBLIC_FIREBASE_API_KEY=...</p>
            <p>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...</p>
            <p>NEXT_PUBLIC_FIREBASE_PROJECT_ID=...</p>
            <p>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...</p>
            <p>NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...</p>
            <p>NEXT_PUBLIC_FIREBASE_APP_ID=...</p>
          </div>
          <a href="https://console.firebase.google.com" target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4 inline-flex items-center gap-2">
            Open Firebase Console <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    );
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-lg text-[hsl(var(--text-muted))]">Loading...</div></div>;

  if (user) {
    redirect('/dashboard');
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (mode === 'signup') {
      if (!isValidUsername(username)) errs.username = '3-20 chars, lowercase letters, numbers, underscores only';
      if (!isValidGmail(email)) errs.email = 'Must be a @gmail.com address';
      const pw = isValidPassword(password);
      if (!pw.valid) errs.password = 'Need 8+ chars, uppercase, lowercase, number & special char';
      if (!displayName.trim()) errs.displayName = 'Required';
    } else {
      if (!email) errs.email = 'Required';
      if (!password) errs.password = 'Required';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoadingBtn('login');
    try {
      await signIn(email, password);
    } catch (e: any) {
      let msg = 'Login failed';
      if (e.code === 'auth/user-not-found') msg = 'No account found with this email';
      else if (e.code === 'auth/wrong-password') msg = 'Wrong password';
      else if (e.code === 'auth/invalid-credential') msg = 'Invalid email or password';
      setErrors({ general: msg });
    } finally {
      setLoadingBtn(null);
    }
  }

  async function handleSignup() {
    if (!validate()) return;
    setLoadingBtn('signup');
    try {
      const u = await signUp(email, password, username);
      await import('@/lib/auth').then(m => m.saveProfile(u, username, displayName, bio, {}));
    } catch (e: any) {
      let msg = 'Signup failed';
      if (e.code === 'auth/email-already-in-use') msg = 'This Gmail is already registered';
      else if (e.code === 'auth/invalid-email') msg = 'Invalid email';
      setErrors({ general: msg });
    } finally {
      setLoadingBtn(null);
    }
  }

  async function checkUsername() {
    if (!username.trim() || !isValidUsername(username)) {
      setUserAvailable(null);
      return;
    }
    setCheckingUser(true);
    try {
      const available = await checkUsernameAvailable(username.toLowerCase());
      setUserAvailable(available);
    } catch {
      setUserAvailable(null);
    } finally {
      setCheckingUser(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[hsl(var(--bg))] relative overflow-hidden">
      {/* Ambient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[hsl(220_90%_55%_/_0.06)] rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[hsl(var(--accent))] flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899l.128-.128a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l.128.128" /></svg>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">LinkMe</h1>
          </div>
          <p className="text-[hsl(var(--text-muted))] text-sm">Your social links, one QR code away.</p>
        </div>

        {/* Card */}
        <div className="card">
          {/* Tabs */}
          <div className="flex bg-[hsl(var(--bg))] rounded-xl p-1 mb-6">
            <button
              onClick={() => setMode('signup')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${mode === 'signup' ? 'bg-[hsl(var(--accent))] text-white shadow' : 'text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text))]'}`}
            >
              Sign Up
            </button>
            <button
              onClick={() => setMode('login')}
              className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${mode === 'login' ? 'bg-[hsl(var(--accent))] text-white shadow' : 'text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text))]'}`}
            >
              Log In
            </button>
          </div>

          {errors.general && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium">
              {errors.general}
            </div>
          )}

          <form onSubmit={e => { e.preventDefault(); mode === 'login' ? handleLogin() : handleSignup(); }}>
            {mode === 'signup' && (
              <>
                {/* Username */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Username</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={username}
                      onChange={e => { setUsername(e.target.value.toLowerCase()); setUserAvailable(null); }}
                      onBlur={checkUsername}
                      placeholder="your_username"
                      className={`input ${errors.username ? 'border-red-500' : ''}`}
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {checkingUser ? <div className="w-5 h-5 border-2 border-[hsl(var(--accent))] border-t-transparent rounded-full animate-spin" /> :
                       userAvailable === true ? <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center"><div className="w-2.5 h-2.5 rounded-full bg-green-500" /></div> :
                       userAvailable === false ? <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center"><div className="w-2.5 h-2.5 rounded-full bg-red-500" /></div> : null}
                    </div>
                  </div>
                  {errors.username && <p className="mt-1 text-xs text-red-400">{errors.username}</p>}
                  {userAvailable === false && !errors.username && <p className="mt-1 text-xs text-red-400">Username taken</p>}
                </div>

                {/* Email */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Gmail Address</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@gmail.com" className={`input ${errors.email ? 'border-red-500' : ''}`} />
                  {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
                </div>

                {/* Password */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a strong password" className={`input ${errors.password ? 'border-red-500' : ''}`} />
                  {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
                  {/* Strength indicator */}
                  {password && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1,2,3,4].map(i => (
                          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= isValidPassword(password).score ? 'bg-[hsl(var(--accent))]' : 'bg-[hsl(var(--border))]'}`} />
                        ))}
                      </div>
                      <p className="text-xs text-[hsl(var(--text-muted))]">8+ chars, uppercase, lowercase, number, special char</p>
                    </div>
                  )}
                </div>

                {/* Display Name */}
                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Display Name</label>
                  <input type="text" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Your name" className={`input ${errors.displayName ? 'border-red-500' : ''}`} />
                  {errors.displayName && <p className="mt-1 text-xs text-red-400">{errors.displayName}</p>}
                </div>

                {/* Bio */}
                <div className="mb-5">
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Bio</label>
                  <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="A short bio..." rows={2} className="input resize-none" maxLength={160} />
                </div>
              </>
            )}

            {mode === 'login' && (
              <>
                <div className="mb-4">
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@gmail.com" className={`input ${errors.email ? 'border-red-500' : ''}`} />
                  {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
                </div>
                <div className="mb-5">
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" className={`input ${errors.password ? 'border-red-500' : ''}`} />
                  {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loadingBtn !== null}
              className="btn btn-primary w-full mb-4"
            >
              {loadingBtn === 'login' ? 'Logging in...' :
               loadingBtn === 'signup' ? 'Creating account...' :
               (mode === 'login' ? 'Log In' : 'Create Profile')}
            </button>

            {mode === 'login' && (
              <button type="button" className="text-sm text-[hsl(var(--accent))] hover:underline mb-5 block">
                Forgot password?
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

export default Page;
