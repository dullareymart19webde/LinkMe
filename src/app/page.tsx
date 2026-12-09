'use client';

import { useState } from 'react';

import { useRouter } from 'next/navigation';
import { FiAlertCircle, FiArrowRight, FiCheck, FiLock, FiMail, FiUser } from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import { checkUsernameAvailable, signIn, signUp } from '@/lib/auth';
import { LinkMark, SocialIcon } from '@/components/SocialIcon';
import {
  authErrorMessage,
  isValidGmail,
  isValidPassword,
  isValidUsername,
} from '@/lib/utils';
import { SOCIAL_PLATFORMS } from '@/lib/types';

type Mode = 'signup' | 'login';
type FieldErrors = Partial<Record<'username' | 'email' | 'password' | 'displayName' | 'general', string>>;

const PLATFORM_STRIP = SOCIAL_PLATFORMS.slice(0, 8);

export default function Home() {
  const { user, loading, firebaseReady } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<Mode>('signup');
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameFree, setUsernameFree] = useState<boolean | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetState, setResetState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [resetError, setResetError] = useState('');

  const passwordRule = isValidPassword(password);

  function switchMode(next: Mode) {
    setMode(next);
    setErrors({});
    setUsernameFree(null);
    setResetOpen(false);
    setResetState('idle');
  }

  async function verifyUsername(value: string) {
    if (!isValidUsername(value)) {
      setUsernameFree(null);
      return;
    }
    setCheckingUsername(true);
    try {
      setUsernameFree(await checkUsernameAvailable(value));
    } catch {
      setUsernameFree(null);
    } finally {
      setCheckingUsername(false);
    }
  }

  function validate(): boolean {
    const next: FieldErrors = {};
    if (mode === 'signup') {
      if (!isValidUsername(username)) next.username = '3–20 characters: lowercase letters, numbers, underscores';
      else if (usernameFree === false) next.username = 'That username is taken';
      if (!isValidGmail(email)) next.email = 'Use a @gmail.com address';
      if (!passwordRule.valid) next.password = 'Meet every requirement below';
      if (!displayName.trim()) next.displayName = 'Tell people what to call you';
    } else {
      if (!email.trim()) next.email = 'Required';
      if (!password) next.password = 'Required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    if (!validate()) return;

    setPending(true);
    setErrors({});
    try {
      if (mode === 'login') {
        await signIn(email.trim(), password);
      } else {
        await signUp(email.trim(), password, username, { displayName, bio });
      }
      router.replace('/dashboard');
    } catch (err) {
      setErrors({ general: authErrorMessage(err, mode === 'login' ? 'Could not log in.' : 'Could not create your profile.') });
    } finally {
      setPending(false);
    }
  }

  async function handleReset(event: React.FormEvent) {
    event.preventDefault();
    if (!isValidGmail(resetEmail.trim())) {
      setResetError('Enter the @gmail.com address on your account');
      setResetState('error');
      return;
    }
    setResetState('sending');
    setResetError('');
    try {
      const { resetPassword } = await import('@/lib/auth');
      await resetPassword(resetEmail.trim());
      setResetState('sent');
    } catch (err) {
      setResetError(authErrorMessage(err, 'Could not send the reset email.'));
      setResetState('error');
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen grid place-items-center px-4">
        <div className="flex items-center gap-3 text-[hsl(var(--text-mute))]">
          <span className="spinner" aria-hidden="true" />
          <span className="text-sm">Loading LinkMe</span>
        </div>
      </main>
    );
  }

  if (user) {
    router.replace('/dashboard');
    return null;
  }

  if (!firebaseReady) {
    return (
      <main className="min-h-screen grid place-items-center px-4 py-12">
        <div className="panel w-full max-w-lg p-8 rise">
          <p className="eyebrow mb-3">Setup required</p>
          <h1 className="font-display text-3xl mb-3">Connect Firebase</h1>
          <p className="text-[hsl(var(--text-mute))] text-sm mb-6">
            LinkMe stores profiles in Firestore. Add your project keys to{' '}
            <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-[hsl(var(--surface-2))] text-[hsl(var(--text))]">
              .env.local
            </code>{' '}
            and restart the dev server.
          </p>
          <div className="panel-inset p-4 font-mono text-xs leading-relaxed text-[hsl(var(--text-mute))] space-y-0.5 mb-6">
            <p className="text-[hsl(var(--signal))]"># .env.local</p>
            <p>NEXT_PUBLIC_FIREBASE_API_KEY=…</p>
            <p>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=…</p>
            <p>NEXT_PUBLIC_FIREBASE_PROJECT_ID=…</p>
            <p>NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=…</p>
            <p>NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=…</p>
            <p>NEXT_PUBLIC_FIREBASE_APP_ID=…</p>
          </div>
          <a
            href="https://console.firebase.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            Open Firebase console <FiArrowRight />
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-10 sm:py-16">
      <div className="mx-auto grid w-full max-w-5xl gap-10 lg:grid-cols-[1.1fr_minmax(22rem,1fr)] lg:items-center lg:gap-16">
        {/* ── Hero ─────────────────────────────────────────────────── */}
        <section className="rise">
          <div className="flex items-center gap-2.5 mb-8">
            <span className="grid h-9 w-9 place-items-center rounded-[0.625rem] bg-[hsl(var(--signal))] text-white">
              <LinkMark className="h-5 w-5" />
            </span>
            <span className="font-display text-xl">LinkMe</span>
          </div>

          <p className="eyebrow mb-4">One handle · every link · one QR</p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] mb-5">
            You are everywhere.
            <br />
            <span className="text-[hsl(var(--signal))]">Your link shouldn&apos;t be.</span>
          </h1>
          <p className="text-[hsl(var(--text-mute))] text-base sm:text-lg max-w-xl mb-8">
            Claim a username, drop in your socials, and hand out one QR code. Whoever scans it
            lands on a page that is unmistakably yours — no app, no login, no friction.
          </p>

          <ol className="grid gap-3 mb-8 sm:grid-cols-3">
            {[
              ['Claim', 'Pick the handle you already use everywhere.'],
              ['Connect', 'Add Facebook, TikTok, GitHub — ten slots, one tap each.'],
              ['Share', 'Print the QR, drop it in a bio, stick it on a laptop.'],
            ].map(([step, copy], i) => (
              <li key={step} className="panel-inset p-4">
                <span className="font-mono text-xs text-[hsl(var(--signal))]">0{i + 1}</span>
                <p className="font-semibold text-sm mt-1 mb-1">{step}</p>
                <p className="text-xs text-[hsl(var(--text-mute))] leading-relaxed">{copy}</p>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[hsl(var(--text-faint))]">
            <span className="eyebrow">Works with</span>
            <div className="flex flex-wrap gap-3 text-lg text-[hsl(var(--text-mute))]">
              {PLATFORM_STRIP.map((p) => (
                <span key={p.key} title={p.label} className="leading-none">
                  <SocialIcon platform={p.key} />
                </span>
              ))}
              <span className="text-xs leading-none">+2 more</span>
            </div>
          </div>
        </section>

        {/* ── Auth panel ───────────────────────────────────────────── */}
        <section className="panel p-6 sm:p-8 rise" style={{ animationDelay: '80ms' }}>
          <div className="flex gap-1 p-1 rounded-[0.625rem] bg-[hsl(var(--surface-2))] mb-6" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className="tab"
              onClick={() => switchMode('signup')}
            >
              Create profile
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className="tab"
              onClick={() => switchMode('login')}
            >
              Log in
            </button>
          </div>

          {errors.general && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[0.625rem] border border-[hsl(var(--danger)/0.35)] bg-[hsl(var(--danger)/0.1)] px-3.5 py-3 mb-5 text-sm text-[hsl(var(--danger))]"
            >
              <FiAlertCircle className="mt-0.5 flex-shrink-0" />
              <span>{errors.general}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {mode === 'signup' && (
              <>
                <div className="mb-4">
                  <label className="field-label" htmlFor="username">
                    Username
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-[hsl(var(--text-faint))]">
                      @
                    </span>
                    <input
                      id="username"
                      className="input input-mono pl-7 pr-10"
                      value={username}
                      onChange={(e) => {
                        setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''));
                        setUsernameFree(null);
                      }}
                      onBlur={(e) => void verifyUsername(e.target.value)}
                      placeholder="your_handle"
                      autoComplete="username"
                      spellCheck={false}
                      aria-invalid={!!errors.username}
                      aria-describedby={errors.username ? 'username-error' : undefined}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2">
                      {checkingUsername ? (
                        <span className="spinner block h-4 w-4 text-[hsl(var(--signal))]" />
                      ) : usernameFree === true ? (
                        <FiCheck className="h-4 w-4 text-[hsl(var(--ok))]" />
                      ) : usernameFree === false ? (
                        <FiAlertCircle className="h-4 w-4 text-[hsl(var(--danger))]" />
                      ) : null}
                    </span>
                  </div>
                  {errors.username ? (
                    <p id="username-error" className="field-error">
                      <FiAlertCircle /> {errors.username}
                    </p>
                  ) : (
                    <p className="field-hint">
                      Your profile lives at <span className="font-mono">/{username || 'your_handle'}</span>
                    </p>
                  )}
                </div>

                <div className="mb-4">
                  <label className="field-label" htmlFor="displayName">
                    Display name
                  </label>
                  <input
                    id="displayName"
                    className="input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Rey Mart Dulla"
                    autoComplete="name"
                    aria-invalid={!!errors.displayName}
                    aria-describedby={errors.displayName ? 'displayName-error' : undefined}
                  />
                  {errors.displayName && (
                    <p id="displayName-error" className="field-error">
                      <FiAlertCircle /> {errors.displayName}
                    </p>
                  )}
                </div>
              </>
            )}

            <div className="mb-4">
              <label className="field-label" htmlFor="email">
                {mode === 'signup' ? 'Gmail address' : 'Email'}
              </label>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-faint))]" />
                <input
                  id="email"
                  type="email"
                  className="input pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  autoComplete="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
              </div>
              {errors.email && (
                <p id="email-error" className="field-error">
                  <FiAlertCircle /> {errors.email}
                </p>
              )}
            </div>

            <div className="mb-5">
              <div className="flex items-baseline justify-between">
                <label className="field-label" htmlFor="password">
                  Password
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    className="btn btn-quiet !py-0 !px-0 text-xs"
                    onClick={() => {
                      setResetOpen((v) => !v);
                      setResetState('idle');
                      setResetError('');
                    }}
                  >
                    {resetOpen ? 'Close' : 'Forgot password?'}
                  </button>
                )}
              </div>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--text-faint))]" />
                <input
                  id="password"
                  type="password"
                  className="input pl-9"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? 'password-error' : 'password-rules'}
                />
              </div>
              {errors.password && (
                <p id="password-error" className="field-error">
                  <FiAlertCircle /> {errors.password}
                </p>
              )}

              {mode === 'signup' && password.length > 0 && (
                <div id="password-rules" className="mt-3">
                  <div className="flex gap-1 mb-2" aria-hidden="true">
                    {passwordRule.checks.map((c) => (
                      <span
                        key={c.label}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          c.met ? 'bg-[hsl(var(--ok))]' : 'bg-[hsl(var(--line))]'
                        }`}
                      />
                    ))}
                  </div>
                  <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
                    {passwordRule.checks.map((c) => (
                      <li
                        key={c.label}
                        className={`flex items-center gap-1.5 text-xs ${
                          c.met ? 'text-[hsl(var(--ok))]' : 'text-[hsl(var(--text-faint))]'
                        }`}
                      >
                        {c.met ? <FiCheck className="h-3 w-3 flex-shrink-0" /> : <span className="h-1 w-1 rounded-full bg-current flex-shrink-0" />}
                        {c.label}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {mode === 'signup' && (
              <div className="mb-5">
                <label className="field-label" htmlFor="bio">
                  Bio <span className="font-normal text-[hsl(var(--text-faint))]">(optional)</span>
                </label>
                <textarea
                  id="bio"
                  className="input resize-none"
                  rows={2}
                  maxLength={160}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Designer. Coffee first. Building things on the internet."
                />
                <p className="field-hint text-right">{bio.length}/160</p>
              </div>
            )}

            <button type="submit" className="btn btn-primary w-full" disabled={pending}>
              {pending ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  {mode === 'signup' ? 'Creating your profile…' : 'Logging in…'}
                </>
              ) : (
                <>
                  <FiUser className="flex-shrink-0" />
                  {mode === 'signup' ? 'Claim my handle' : 'Log in'}
                </>
              )}
            </button>
          </form>

          {mode === 'login' && resetOpen && (
            <div className="mt-5 border-t border-[hsl(var(--line))] pt-5">
              {resetState === 'sent' ? (
                <p className="flex items-center gap-2 text-sm text-[hsl(var(--ok))]">
                  <FiCheck /> Reset link sent to {resetEmail}. Check your inbox.
                </p>
              ) : (
                <form onSubmit={handleReset} noValidate>
                  <label className="field-label" htmlFor="resetEmail">
                    Send a password reset link
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="resetEmail"
                      type="email"
                      className="input"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      aria-invalid={resetState === 'error'}
                    />
                    <button type="submit" className="btn btn-ghost" disabled={resetState === 'sending'}>
                      {resetState === 'sending' ? <span className="spinner" /> : 'Send'}
                    </button>
                  </div>
                  {resetError && (
                    <p className="field-error">
                      <FiAlertCircle /> {resetError}
                    </p>
                  )}
                </form>
              )}
            </div>
          )}

          <p className="mt-6 text-center text-xs text-[hsl(var(--text-faint))]">
            {mode === 'signup' ? 'Already have a handle? ' : 'New here? '}
            <button
              type="button"
              className="text-[hsl(var(--signal))] hover:underline font-medium"
              onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
            >
              {mode === 'signup' ? 'Log in' : 'Create a profile'}
            </button>
          </p>
        </section>
      </div>

      <footer className="mx-auto mt-14 max-w-5xl border-t border-[hsl(var(--line))] pt-6 text-xs text-[hsl(var(--text-faint))]">
        LinkMe — your links, one QR code away.
      </footer>
    </main>
  );
}