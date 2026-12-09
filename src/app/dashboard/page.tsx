'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { getProfile, saveProfile, resetPassword, logOut, UserProfile, SocialLinks } from '@/lib/auth';
import { normalizeUrl } from '@/lib/utils';
import { redirect } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { FiSettings, FiMail, FiLogOut, FiExternalLink, FiCheck, FiCopy, FiDownload, FiPlus } from 'react-icons/fi';
import { FaFacebook, FaInstagram, FaTiktok, FaXTwitter, FaYoutube, FaLinkedin, FaGithub, FaTelegram, FaWhatsapp, FaGlobe } from 'react-icons/fa6';

const SOCIAL_KEYS: (keyof SocialLinks)[] = ['facebook', 'instagram', 'tiktok', 'x', 'youtube', 'linkedin', 'github', 'telegram', 'whatsapp', 'customUrl'];
const ICON_MAP: Record<keyof SocialLinks, React.ReactNode> = {
  facebook: <FaFacebook />,
  instagram: <FaInstagram />,
  tiktok: <FaTiktok />,
  x: <FaXTwitter />,
  youtube: <FaYoutube />,
  linkedin: <FaLinkedin />,
  github: <FaGithub />,
  telegram: <FaTelegram />,
  whatsapp: <FaWhatsapp />,
  customUrl: <FaGlobe />,
};

interface Props {
  profile: UserProfile;
  userUid: string;
  onUpdate?: () => void;
}

function SocialGrid({ profile, userUid, onUpdate }: Props) {
  const [editingKey, setEditingKey] = useState<keyof SocialLinks | null>(null);
  const [editValue, setEditValue] = useState('');

  function startEdit(key: keyof SocialLinks) {
    setEditingKey(key);
    setEditValue(profile.socials[key] || '');
  }

  function saveEdit(key: keyof SocialLinks) {
    const val = normalizeUrl(editValue);
    const newSocials = { ...profile.socials, [key]: val || undefined };
    saveProfile(userUid, profile.username, profile.displayName, profile.bio, newSocials).then(() => {
      onUpdate?.();
    }).catch(() => {});
    setEditingKey(null);
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
      {SOCIAL_KEYS.map(key => {
        const hasLink = !!profile.socials[key];
        const isActive = editingKey === key;
        const Icon = ICON_MAP[key];
        return (
          <div key={key} className="relative">
            {isActive ? (
              <div className="icon-btn w-full flex items-center gap-2 p-3 has-link">
                {Icon}
                <input
                  type="text"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 bg-transparent outline-none text-sm"
                  autoFocus
                />
                <button onClick={() => saveEdit(key)} className="text-green-500 hover:text-green-400"><FiCheck /></button>
                <button onClick={() => setEditingKey(null)} className="text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text))]"><span className="text-lg leading-none">&times;</span></button>
              </div>
            ) : (
              <button
                className={`icon-btn w-full ${hasLink ? 'has-link' : 'inactive'} flex items-center justify-center gap-2`}
                onClick={() => startEdit(key)}
                title={hasLink ? profile.socials[key] : `Add ${key === 'x' ? 'X/Twitter' : key}`}
              >
                <span className="text-lg">{Icon}</span>
                {hasLink && <div className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-green-500 flex items-center justify-center"><FiCheck className="w-2 h-2 text-white" /></div>}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function QrCard({ username }: { username: string }) {
  const url = typeof window !== 'undefined' ? window.location.origin + '/' + username : '';
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  async function downloadQr() {
    const svgEl = document.querySelector('#qr-svg') as SVGSVGElement;
    if (!svgEl) return;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    const img = new Image();
    img.onload = () => {
      canvas.width = 512;
      canvas.height = 512;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 512, 512);
      ctx.drawImage(img, 0, 0, 512, 512);
      const link = document.createElement('a');
      link.download = `${username}_qr.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Your QR Code</h3>
        <button onClick={() => setShowQr(!showQr)} className="btn btn-secondary text-xs">
          {showQr ? 'Hide' : 'Show'}
        </button>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <input
          readOnly
          value={url}
          className="flex-1 input text-xs cursor-pointer"
          onClick={copyLink}
          placeholder="Your profile URL"
        />
        {copied ? <span className="text-green-500 text-xs font-medium">Copied!</span> : <FiCopy className="text-[hsl(var(--text-muted))]" />}
      </div>

      {showQr && (
        <div className="flex flex-col items-center gap-4">
          <div className="w-48 h-48 p-2 bg-white rounded-xl shadow-inner flex items-center justify-center border border-[hsl(var(--border))]">
            <QRCodeSVG id="qr-svg" value={url} size={200} bgColor="#ffffff" fgColor="#18181b" />
          </div>
          <div className="flex gap-2">
            <button onClick={downloadQr} className="btn btn-primary flex items-center gap-2 justify-center"><FiDownload /> Download QR</button>
            <button onClick={copyLink} className="btn btn-secondary flex items-center gap-2 justify-center"><FiCopy /> Copy</button>
          </div>
          <p className="text-xs text-[hsl(var(--text-muted))] text-center">Scan this to visit your profile</p>
        </div>
      )}
    </div>
  );
}

function ProfilePreview({ profile }: { profile: UserProfile }) {
  return (
    <div className="card">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-2xl bg-[hsl(var(--accent))] flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
          {profile.displayName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-lg truncate">{profile.displayName || 'No name set'}</h3>
          <p className="text-[hsl(var(--text-muted))] text-sm truncate">@{profile.username}</p>
          {profile.bio && <p className="text-sm text-[hsl(var(--text))] mt-1 line-clamp-2">{profile.bio}</p>}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {Object.entries(profile.socials).filter(([, v]) => v).slice(0, 5).map(([key, val]) => (
              <a key={key} href={val} target="_blank" rel="noopener noreferrer" className="text-xs px-2 py-1 rounded-lg bg-[hsl(var(--accent))]/10 text-[hsl(var(--accent))] font-medium hover:bg-[hsl(var(--accent))]/20 truncate max-w-[120px]">
                {key === 'x' ? 'X' : key === 'customUrl' ? 'Website' : key.charAt(0).toUpperCase() + key.slice(1, 2)}
                <FiExternalLink className="inline ml-0.5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, loading, logout, firebaseReady } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetDone, setResetDone] = useState(false);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="text-[hsl(var(--text-muted))]">Loading...</div></div>;
  if (!user) redirect('/');
  if (!firebaseReady) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="card max-w-md text-center">
          <h1 className="text-xl font-bold mb-3">Firebase not configured</h1>
          <p className="text-[hsl(var(--text-muted))] mb-4">Set your Firebase keys in <code className="px-1 py-0.5 rounded bg-[hsl(var(--bg))] text-xs">.env.local</code> and restart the server.</p>
          <a href="/" className="btn btn-primary">Back to home</a>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (!user) { setLoadingProfile(false); return; }
    getProfile(user.uid).then(p => {
      setProfile(p);
      setLoadingProfile(false);
    });
  }, [user?.uid]);

  async function handleSave() {
    if (!profile) return;
    setSaving(true);
    await saveProfile(uid, profile.username, profile.displayName, profile.bio, profile.socials);
    setSaving(false);
  }

  async function handleReset() {
    if (!resetEmail) return;
    try {
      await resetPassword(resetEmail);
      setResetDone(true);
    } catch (e: any) {
      alert(e.message || 'Could not send reset email');
    }
  }

  const uid = user!.uid;

  return (
    <div className="min-h-screen bg-[hsl(var(--bg))]">
      {/* Header */}
      <header className="sticky top-0 z-30 backdrop-blur-lg bg-[hsl(var(--bg))]/80 border-b border-[hsl(var(--border))]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[hsl(var(--accent))] flex items-center justify-center">
              <FiSettings className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg">LinkMe</span>
          </div>
          <div className="flex items-center gap-2">
            {profile?.email && (
              <button onClick={() => setShowReset(!showReset)} className="btn btn-secondary text-xs flex items-center gap-1"><FiMail />{showReset ? 'Close' : 'Reset'}</button>
            )}
            <button onClick={logout} className="btn btn-secondary text-xs flex items-center gap-1 text-red-400 hover:border-red-500/50"><FiLogOut />Sign out</button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {loadingProfile ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-[hsl(var(--accent))] border-t-transparent rounded-full animate-spin" /></div>
        ) : !profile ? (
          <div className="card text-center py-12">
            <div className="text-5xl mb-4">🛠️</div>
            <p className="text-[hsl(var(--text-muted))] mb-4">No profile yet. Create your links below.</p>
          </div>
        ) : (
          <>
            {/* Profile Settings */}
            <div className="card mb-6">
              <h2 className="font-bold text-lg mb-4">Profile Settings</h2>
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Display Name</label>
                  <input
                    type="text"
                    value={profile.displayName}
                    onChange={e => setProfile({ ...profile, displayName: e.target.value })}
                    className="input"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Username</label>
                  <input type="text" value={profile.username} disabled className="input opacity-70 cursor-not-allowed" />
                  <p className="text-xs text-[hsl(var(--text-muted))] mt-1">@{profile.username}.linkme.com</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1.5 text-[hsl(var(--text))]">Bio <span className="text-[hsl(var(--text-muted))] font-normal">(max 160 chars)</span></label>
                  <textarea
                    value={profile.bio}
                    onChange={e => setProfile({ ...profile, bio: e.target.value.slice(0, 160) })}
                    rows={2}
                    className="input resize-none"
                    placeholder="Tell the world about yourself..."
                  />
                  <p className="text-xs text-[hsl(var(--text-muted))] mt-1 text-right">{profile.bio.length}/160</p>
                </div>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="btn btn-primary mt-2"
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </div>

            {/* Social Links */}
            <div className="card mb-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-lg">Social Links</h2>
                <span className="text-xs text-[hsl(var(--text-muted))]">Click an icon to add your link</span>
              </div>
              <SocialGrid profile={profile} userUid={uid} onUpdate={() => getProfile(uid).then(setProfile)} />
            </div>

            {/* QR Code */}
            <div className="grid gap-6 md:grid-cols-2">
              <QrCard username={profile.username} />
              <ProfilePreview profile={profile} />
            </div>

            {/* Reset Password */}
            {showReset && (
              <div className="card mt-6 border border-red-500/20 bg-red-500/5">
                <h3 className="font-semibold mb-2 text-red-400">Reset Password</h3>
                {resetDone ? (
                  <p className="text-sm">Reset link sent! Check your inbox.</p>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={e => setResetEmail(e.target.value)}
                      placeholder="your@gmail.com"
                      className="input flex-1"
                    />
                    <button onClick={handleReset} className="btn btn-secondary text-sm">Send</button>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
