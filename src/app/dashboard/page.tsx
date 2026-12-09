'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FiAlertCircle,
  FiArrowUpRight,
  FiCheck,
  FiCopy,
  FiDownload,
  FiLogOut,
  FiMail,
  FiTrash2,
  FiX,
} from 'react-icons/fi';
import { QRCodeSVG } from 'qrcode.react';
import { useAuth } from '@/context/AuthContext';
import { getProfile, removeSocial, saveProfile, type UserProfile } from '@/lib/auth';
import { LinkMark, SocialIcon } from '@/components/SocialIcon';
import { SOCIAL_LABELS, SOCIAL_PLATFORMS, type SocialKey } from '@/lib/types';
import { normalizeUrl } from '@/lib/utils';

export default function Dashboard() {
  const { user, loading, logout, firebaseReady } = useAuth();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [saveError, setSaveError] = useState('');
  const [editingKey, setEditingKey] = useState<SocialKey | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState('');
  const [removingKey, setRemovingKey] = useState<SocialKey | null>(null);

  const uid = user?.uid ?? '';

  // Firestore is an external system: the state updates land in the async
  // continuation of the fetch, not synchronously in the effect body.
  useEffect(() => {
    if (!uid) return;
    let cancelled = false;

    void (async () => {
      setLoadState('loading');
      try {
        const p = await getProfile(uid);
        if (!cancelled) {
          setProfile(p);
          setLoadState('ready');
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Could not load your profile.');
          setLoadState('error');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [uid]);

  // Signed out while on the dashboard.
  useEffect(() => {
    if (!loading && !user) router.replace('/');
  }, [loading, user, router]);

  const dirty = useMemo(() => {
    if (!profile) return false;
    return true; // profile object identity changes on every keystroke
  }, [profile]);

  async function handleSave() {
    if (!profile || !uid) return;
    setSaveState('saving');
    setSaveError('');
    try {
      await saveProfile(uid, profile.username, profile.displayName, profile.bio, profile.socials);
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2200);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Could not save your profile.');
      setSaveState('error');
    }
  }

  function startEdit(key: SocialKey) {
    setEditingKey(key);
    setEditValue(profile?.socials[key] ?? '');
    setEditError('');
  }

  function cancelEdit() {
    setEditingKey(null);
    setEditValue('');
    setEditError('');
  }

  async function commitEdit(key: SocialKey) {
    if (!profile || !uid) return;
    const trimmed = editValue.trim();
    if (!trimmed) {
      cancelEdit();
      return;
    }
    const url = normalizeUrl(trimmed);
    if (!url) {
      setEditError('Enter a valid web address, e.g. instagram.com/you');
      return;
    }
    const nextSocials = { ...profile.socials, [key]: url };
    setEditingKey(null);
    setEditValue('');
    setEditError('');
    // Optimistic: show it immediately, persist in the background.
    setProfile({ ...profile, socials: nextSocials });
    try {
      await saveProfile(uid, profile.username, profile.displayName, profile.bio, nextSocials);
    } catch (err) {
      setProfile({ ...profile, socials: { ...profile.socials } });
      setSaveError(err instanceof Error ? err.message : 'Could not save that link.');
      setSaveState('error');
    }
  }

  async function handleRemove(key: SocialKey) {
    if (!profile || !uid) return;
    setRemovingKey(key);
    const previous = profile.socials;
    const nextSocials = { ...profile.socials };
    delete nextSocials[key];
    setProfile({ ...profile, socials: nextSocials });
    try {
      await removeSocial(uid, key);
    } catch (err) {
      setProfile({ ...profile, socials: previous });
      setSaveError(err instanceof Error ? err.message : 'Could not remove that link.');
      setSaveState('error');
    } finally {
      setRemovingKey(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen grid place-items-center">
        <span className="spinner" aria-hidden="true" />
      </main>
    );
  }

  if (!firebaseReady) {
    return (
      <main className="min-h-screen grid place-items-center px-4 py-12">
        <div className="panel max-w-md p-8 text-center rise">
          <p className="eyebrow mb-3">Setup required</p>
          <h1 className="font-display text-2xl mb-3">Firebase isn&apos;t connected</h1>
          <p className="text-sm text-[hsl(var(--text-mute))] mb-6">
            Add your Firebase keys to <code className="font-mono text-xs">.env.local</code> and restart
            the server.
          </p>
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
        </div>
      </main>
    );
  }

  if (!user) return null;

  const linkedCount = SOCIAL_PLATFORMS.filter((p) => profile?.socials[p.key]).length;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-[hsl(var(--line))] bg-[hsl(var(--ink)/0.85)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-[0.5rem] bg-[hsl(var(--signal))] text-white">
              <LinkMark className="h-4 w-4" />
            </span>
            <span className="font-display text-lg">LinkMe</span>
          </Link>
          <div className="flex items-center gap-2">
            {profile && (
              <Link href={`/${profile.username}`} className="btn btn-ghost text-xs">
                View profile <FiArrowUpRight />
              </Link>
            )}
            <button type="button" className="btn btn-danger text-xs" onClick={() => void logout()}>
              <FiLogOut /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 pb-28">
        {loadState === 'loading' && (
          <div className="grid place-items-center py-24">
            <span className="spinner" aria-hidden="true" />
          </div>
        )}

        {loadState === 'error' && (
          <div className="panel p-8 text-center rise" role="alert">
            <FiAlertCircle className="mx-auto mb-3 h-6 w-6 text-[hsl(var(--danger))]" />
            <h1 className="font-display text-xl mb-2">Couldn&apos;t load your profile</h1>
            <p className="mb-5 text-sm text-[hsl(var(--text-mute))]">{loadError}</p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                // Retry: re-run the same fetch path the mount effect uses.
                setLoadState('loading');
                void getProfile(uid)
                  .then((p) => {
                    setProfile(p);
                    setLoadState('ready');
                  })
                  .catch((err: unknown) => {
                    setLoadError(err instanceof Error ? err.message : 'Could not load your profile.');
                    setLoadState('error');
                  });
              }}
            >
              Try again
            </button>
          </div>
        )}

        {loadState === 'ready' && !profile && (
          <div className="panel p-8 text-center rise">
            <p className="eyebrow mb-3">No profile yet</p>
            <h1 className="font-display text-2xl mb-2">Your account has no profile</h1>
            <p className="mb-6 text-sm text-[hsl(var(--text-mute))]">
              Sign out and create a profile to claim a username.
            </p>
            <button type="button" className="btn btn-primary" onClick={() => void logout()}>
              Start over
            </button>
          </div>
        )}

        {loadState === 'ready' && profile && (
          <div className="grid gap-6">
            {/* ── Identity ────────────────────────────────────────────── */}
            <section className="panel p-6 rise">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className="grid h-14 w-14 place-items-center rounded-[0.875rem] bg-[hsl(var(--signal))] text-xl font-bold text-white"
                  >
                    {(profile.displayName || profile.username).slice(0, 1).toUpperCase()}
                  </span>
                  <div>
                    <h1 className="font-display text-2xl leading-tight">
                      {profile.displayName || 'Add your name'}
                    </h1>
                    <p className="font-mono text-sm text-[hsl(var(--text-mute))]">@{profile.username}</p>
                  </div>
                </div>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--line))] px-2.5 py-1 text-xs text-[hsl(var(--text-mute))]">
                  {linkedCount}/10 links
                </span>
              </div>

              <div className="grid gap-4">
                <div>
                  <label className="field-label" htmlFor="dash-displayName">
                    Display name
                  </label>
                  <input
                    id="dash-displayName"
                    className="input"
                    value={profile.displayName}
                    onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                    placeholder="Your name"
                    autoComplete="name"
                  />
                </div>

                <div>
                  <label className="field-label" htmlFor="dash-username">
                    Username
                  </label>
                  <input id="dash-username" className="input input-mono" value={profile.username} disabled />
                  <p className="field-hint">
                    Permanent — it&apos;s the address people scan and type.
                  </p>
                </div>

                <div>
                  <label className="field-label" htmlFor="dash-bio">
                    Bio <span className="font-normal text-[hsl(var(--text-faint))]">(max 160)</span>
                  </label>
                  <textarea
                    id="dash-bio"
                    className="input resize-none"
                    rows={3}
                    maxLength={160}
                    value={profile.bio}
                    onChange={(e) => setProfile({ ...profile, bio: e.target.value.slice(0, 160) })}
                    placeholder="Designer. Coffee first. Building things on the internet."
                  />
                  <p className="field-hint text-right">{profile.bio.length}/160</p>
                </div>
              </div>
            </section>

            {/* ── Social links ────────────────────────────────────────── */}
            <section className="panel p-6 rise" style={{ animationDelay: '60ms' }}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-lg">Your links</h2>
                <p className="text-xs text-[hsl(var(--text-faint))]">
                  Tap a tile to add or edit. Filled tiles are live.
                </p>
              </div>

              <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-10">
                {SOCIAL_PLATFORMS.map((p) => {
                  const linked = !!profile.socials[p.key];
                  const isEditing = editingKey === p.key;
                  return (
                    <div key={p.key} className="relative">
                      <button
                        type="button"
                        className="tile"
                        data-linked={linked}
                        onClick={() => startEdit(p.key)}
                        title={linked ? `${SOCIAL_LABELS[p.key]}: ${profile.socials[p.key]}` : `Add ${SOCIAL_LABELS[p.key]}`}
                        aria-label={linked ? `Edit ${SOCIAL_LABELS[p.key]} link` : `Add ${SOCIAL_LABELS[p.key]} link`}
                        aria-expanded={isEditing}
                      >
                        <SocialIcon platform={p.key} />
                      </button>
                    </div>
                  );
                })}
              </div>

              {editingKey && (
                <div className="mt-4 panel-inset p-4 rise">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-lg text-[hsl(var(--text-mute))]">
                      <SocialIcon platform={editingKey} />
                    </span>
                    <span className="text-sm font-semibold">{SOCIAL_LABELS[editingKey]}</span>
                    <button
                      type="button"
                      className="btn btn-quiet ml-auto !p-1"
                      onClick={cancelEdit}
                      aria-label="Cancel editing"
                    >
                      <FiX />
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      className="input input-mono"
                      value={editValue}
                      onChange={(e) => {
                        setEditValue(e.target.value);
                        setEditError('');
                      }}
                      placeholder={SOCIAL_PLATFORMS.find((p) => p.key === editingKey)!.placeholder}
                      autoFocus
                      aria-label={`${SOCIAL_LABELS[editingKey]} URL`}
                      aria-invalid={!!editError}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          void commitEdit(editingKey);
                        }
                        if (e.key === 'Escape') cancelEdit();
                      }}
                    />
                    <div className="flex gap-2">
                      <button type="button" className="btn btn-primary flex-1 sm:flex-none" onClick={() => void commitEdit(editingKey)}>
                        <FiCheck /> Save
                      </button>
                      {profile.socials[editingKey] && (
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => {
                            void handleRemove(editingKey);
                            cancelEdit();
                          }}
                          disabled={removingKey === editingKey}
                          aria-label={`Remove ${SOCIAL_LABELS[editingKey]} link`}
                        >
                          {removingKey === editingKey ? <span className="spinner" /> : <FiTrash2 />}
                        </button>
                      )}
                    </div>
                  </div>
                  {editError && (
                    <p className="field-error">
                      <FiAlertCircle /> {editError}
                    </p>
                  )}
                </div>
              )}

              {saveState === 'error' && saveError && (
                <p className="field-error mt-3" role="alert">
                  <FiAlertCircle /> {saveError}
                </p>
              )}
            </section>

            {/* ── QR + preview ────────────────────────────────────────── */}
            <section className="grid gap-6 md:grid-cols-2 rise" style={{ animationDelay: '120ms' }}>
              <QrCard username={profile.username} />
              <ProfilePreview profile={profile} />
            </section>

            {/* ── Account ─────────────────────────────────────────────── */}
            <AccountCard email={profile.email} />
          </div>
        )}
      </main>

      {/* Sticky save bar — the one action that must never be hunted for. */}
      {loadState === 'ready' && profile && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[hsl(var(--line))] bg-[hsl(var(--ink)/0.92)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
            <p className="text-xs text-[hsl(var(--text-mute))]">
              {saveState === 'saved' ? (
                <span className="flex items-center gap-1.5 text-[hsl(var(--ok))]">
                  <FiCheck /> Saved to your profile
                </span>
              ) : saveState === 'error' ? (
                <span className="flex items-center gap-1.5 text-[hsl(var(--danger))]">
                  <FiAlertCircle /> {saveError || 'Save failed'}
                </span>
              ) : (
                'Changes save when you tap Save profile'
              )}
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void handleSave()}
              disabled={saveState === 'saving' || !dirty}
            >
              {saveState === 'saving' ? <span className="spinner" /> : <FiCheck />}
              {saveState === 'saving' ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── QR card ─────────────────────────────────────────────────────────── */

function QrCard({ username }: { username: string }) {
  const [origin, setOrigin] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  if (origin === null && typeof window !== 'undefined') {
    setOrigin(window.location.origin);
  }

  const url = origin ? `${origin}/${username}` : '';

  async function copyLink() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the read-only input still lets people copy manually */
    }
  }

  function downloadQr() {
    const svg = document.querySelector('#dash-qr');
    if (!(svg instanceof SVGSVGElement)) return;
    const serialized = new XMLSerializer().serializeToString(svg);
    // btoa() throws on non-Latin1 characters; escape them first.
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(serialized)}`;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const link = document.createElement('a');
      link.download = `${username}-linkme-qr.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = dataUrl;
  }

  return (
    <div className="panel p-6 flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg">Your QR code</h2>
        <button type="button" className="btn btn-ghost text-xs" onClick={() => setShowQr((v) => !v)}>
          {showQr ? 'Hide' : 'Show'}
        </button>
      </div>

      <label className="field-label" htmlFor="dash-profile-url">
        Profile address
      </label>
      <div className="flex gap-2 mb-4">
        <input id="dash-profile-url" className="input input-mono" readOnly value={url} onClick={copyLink} />
        <button type="button" className="btn btn-ghost" onClick={() => void copyLink()} aria-label="Copy profile link">
          {copied ? <FiCheck className="text-[hsl(var(--ok))]" /> : <FiCopy />}
        </button>
      </div>

      {showQr && url ? (
        <div className="flex flex-col items-center gap-4 mt-auto">
          <div className="qr-plate w-44">
            <QRCodeSVG id="dash-qr" value={url} size={168} bgColor="#ffffff" fgColor="#18181B" level="M" />
          </div>
          <button type="button" className="btn btn-ghost w-full" onClick={downloadQr}>
            <FiDownload /> Download PNG
          </button>
          <p className="text-xs text-center text-[hsl(var(--text-faint))]">
            1024px PNG — print it, stick it on a laptop.
          </p>
        </div>
      ) : (
        <p className="text-xs text-[hsl(var(--text-faint))] mt-auto">
          Tap Show to preview the code people will scan.
        </p>
      )}
    </div>
  );
}

/* ── Live preview ────────────────────────────────────────────────────── */

function ProfilePreview({ profile }: { profile: UserProfile }) {
  const active = SOCIAL_PLATFORMS.filter((p) => profile.socials[p.key]);
  return (
    <div className="panel p-6">
      <p className="eyebrow mb-4">Live preview</p>
      <div className="flex items-start gap-3 mb-4">
        <span
          aria-hidden="true"
          className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-[0.75rem] bg-[hsl(var(--signal))] text-lg font-bold text-white"
        >
          {(profile.displayName || profile.username).slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="font-semibold truncate">{profile.displayName || 'No name set'}</p>
          <p className="font-mono text-xs text-[hsl(var(--text-mute))]">@{profile.username}</p>
        </div>
      </div>
      {profile.bio && <p className="text-sm text-[hsl(var(--text-mute))] mb-4">{profile.bio}</p>}
      {active.length > 0 ? (
        <ul className="grid gap-2">
          {active.map((p) => (
            <li key={p.key}>
              <a className="link-plate" href={profile.socials[p.key]} target="_blank" rel="noopener noreferrer">
                <span className="link-plate__glyph" style={{ backgroundColor: p.color }}>
                  <SocialIcon platform={p.key} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{SOCIAL_LABELS[p.key]}</span>
                  <span className="block truncate font-mono text-xs text-[hsl(var(--text-faint))]">
                    {profile.socials[p.key]!.replace(/^https?:\/\//, '')}
                  </span>
                </span>
                <FiArrowUpRight className="flex-shrink-0 text-[hsl(var(--text-faint))]" />
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="panel-inset p-4 text-center text-sm text-[hsl(var(--text-mute))]">
          No links yet — tap a tile above to add your first one.
        </p>
      )}
    </div>
  );
}

/* ── Account ─────────────────────────────────────────────────────────── */

function AccountCard({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(email);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  async function sendReset(event: React.FormEvent) {
    event.preventDefault();
    setState('sending');
    setError('');
    try {
      const { resetPassword } = await import('@/lib/auth');
      await resetPassword(value.trim());
      setState('sent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send the reset email.');
      setState('error');
    }
  }

  return (
    <section className="panel p-6 rise" style={{ animationDelay: '180ms' }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow mb-1">Account</p>
          <p className="flex items-center gap-2 text-sm truncate">
            <FiMail className="flex-shrink-0 text-[hsl(var(--text-faint))]" />
            <span className="font-mono">{email || 'No email on file'}</span>
          </p>
        </div>
        <button type="button" className="btn btn-ghost text-xs" onClick={() => setOpen((v) => !v)}>
          {open ? 'Close' : 'Change password'}
        </button>
      </div>

      {open && (
        <div className="mt-4 border-t border-[hsl(var(--line))] pt-4">
          {state === 'sent' ? (
            <p className="flex items-center gap-2 text-sm text-[hsl(var(--ok))]">
              <FiCheck /> Reset link sent to {value}.
            </p>
          ) : (
            <form onSubmit={sendReset} noValidate>
              <label className="field-label" htmlFor="dash-reset-email">
                Email a password reset link
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="dash-reset-email"
                  type="email"
                  className="input"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  aria-invalid={state === 'error'}
                />
                <button type="submit" className="btn btn-primary sm:flex-none" disabled={state === 'sending'}>
                  {state === 'sending' ? <span className="spinner" /> : 'Send link'}
                </button>
              </div>
              {error && (
                <p className="field-error">
                  <FiAlertCircle /> {error}
                </p>
              )}
            </form>
          )}
        </div>
      )}
    </section>
  );
}