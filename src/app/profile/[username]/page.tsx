'use client';

import { useEffect, useState } from 'react';
import { getProfileByUsername, UserProfile } from '@/lib/auth';
import { useParams } from 'next/navigation';
import { FiExternalLink, FiCheck, FiCopy, FiDownload, FiPlus } from 'react-icons/fi';
import { FaFacebook, FaInstagram, FaTiktok, FaXTwitter, FaYoutube, FaLinkedin, FaGithub, FaTelegram, FaWhatsapp, FaGlobe } from 'react-icons/fa6';
import { QRCodeSVG } from 'qrcode.react';

const SOCIAL_KEYS: (keyof NonNullable<UserProfile['socials']>)[] = ['facebook', 'instagram', 'tiktok', 'x', 'youtube', 'linkedin', 'github', 'telegram', 'whatsapp', 'customUrl'];
const ICON_MAP: Record<keyof NonNullable<UserProfile['socials']>, React.ReactNode> = {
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
const COLOR_MAP: Record<keyof NonNullable<UserProfile['socials']>, string> = {
  facebook: '#1877F2',
  instagram: '#E4405F',
  tiktok: '#111111',
  x: '#111111',
  youtube: '#FF0000',
  linkedin: '#0A66C2',
  github: '#1F2937',
  telegram: '#0088CC',
  whatsapp: '#25D366',
  customUrl: '#6B7280',
};

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!username) { setLoading(false); return; }
    getProfileByUsername(username as string).then(p => {
      setProfile(p);
      setLoading(false);
    });
  }, [username]);

  const profileUrl = typeof window !== 'undefined' ? window.location.origin + '/' + (username as string) : '';

  async function downloadQr() {
    const svgEl = document.querySelector('#profile-qr') as SVGSVGElement;
    if (!svgEl || !profile) return;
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
      link.download = `${profile.username}_qr.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  function getInitials(name: string) {
    return name.slice(0, 2).toUpperCase();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--bg))]">
        <div className="text-[hsl(var(--text-muted))]">Loading...</div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--bg))] px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-[hsl(var(--accent))]/10 flex items-center justify-center text-3xl">
            <FiPlus />
          </div>
          <h1 className="text-2xl font-bold mb-2">Profile not found</h1>
          <p className="text-[hsl(var(--text-muted))] mb-6">@{username} hasn&apos;t created a LinkMe profile yet.</p>
          <a href="/" className="btn btn-primary inline-flex items-center gap-2">
            <FiPlus /> Create this profile
          </a>
        </div>
      </div>
    );
  }

  const activeLinks = Object.entries(profile.socials).filter(([k, v]) => k in ICON_MAP && v && v.length > 0) as Array<[keyof NonNullable<UserProfile['socials']>, string]>;

  return (
    <div className="min-h-screen bg-[hsl(var(--bg))] flex flex-col items-center px-4 py-8">
      {/* Back */}
      <button onClick={() => window.history.back()} className="text-sm text-[hsl(var(--text-muted))] mb-6 hover:text-[hsl(var(--text))] flex items-center gap-1">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
        Back
      </button>

      {/* Main card */}
      <div className="w-full max-w-md card relative overflow-hidden">
        {/* Decorative top gradient */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[hsl(var(--accent))] to-purple-500/50" />

        <div className="flex items-start gap-4 mb-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[hsl(var(--accent))] to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg flex-shrink-0">
            {getInitials(profile.displayName || profile.username)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-xl truncate">{profile.displayName || 'No name set'}</h1>
              <div className="w-5 h-5 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0"><FiCheck className="w-3 h-3 text-green-500" /></div>
            </div>
            <p className="text-[hsl(var(--text-muted))] text-sm">@{profile.username}</p>
            <div className="flex flex-wrap gap-1 mt-2">
              {activeLinks.slice(0, 4).map(([key]) => (
                <span key={key} className="text-xs px-2 py-0.5 rounded-lg bg-[hsl(var(--accent))]/10 text-[hsl(var(--accent))]">
                  {key === 'x' ? 'X' : key.charAt(0).toUpperCase() + key.slice(1, 2)}
                </span>
              ))}
            </div>
            {profile.bio && <p className="text-sm text-[hsl(var(--text))] mt-2">{profile.bio}</p>}
          </div>
        </div>

        {/* Social icons */}
        {activeLinks.length > 0 ? (
          <div className="flex flex-wrap justify-center gap-3 mb-5 p-3 rounded-xl bg-[hsl(var(--bg))] border border-[hsl(var(--border))]">
            {activeLinks.map(([key, val]) => (
              <a
                key={key}
                href={val}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md transition-all hover:scale-110 hover:shadow-lg"
                style={{ backgroundColor: COLOR_MAP[key] }}
                title={key === 'x' ? 'X (Twitter)' : key.charAt(0).toUpperCase() + key.slice(1)}
              >
                <span className="transition-transform group-hover:scale-110">{ICON_MAP[key]}</span>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white flex items-center justify-center shadow">
                  <FiExternalLink className="w-3 h-3" />
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="text-center py-4 mb-5 rounded-xl bg-[hsl(var(--bg))] border border-[hsl(var(--border))]">
            <p className="text-[hsl(var(--text-muted))] text-sm">No social links added yet</p>
          </div>
        )}

        {/* QR Code */}
        <div className="border-t border-[hsl(var(--border))] pt-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-[hsl(var(--text))]">Scan to visit</p>
            {profileUrl && (
              <button onClick={copyLink} className="text-xs text-[hsl(var(--accent))] hover:underline flex items-center gap-1">
                {copied ? 'Copied!' : <><FiCopy className="w-3.5 h-3.5" /> Copy</>}
              </button>
            )}
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="w-48 h-48 p-3 bg-white rounded-xl flex items-center justify-center shadow-md border border-[hsl(var(--border))]">
              <QRCodeSVG id="profile-qr" value={profileUrl} size={190} bgColor="#ffffff" fgColor="#18181b" />
            </div>
            <button onClick={downloadQr} className="btn btn-secondary text-xs flex items-center gap-2">
              <FiDownload className="w-3.5 h-3.5" /> Download QR Code
            </button>
          </div>
        </div>
      </div>

      {/* Share link */}
      <div className="mt-4 text-center">
        <p className="text-xs text-[hsl(var(--text-muted))] mb-2">Share this profile</p>
        <div className="flex items-center gap-2">
          <input readOnly value={profileUrl} className="flex-1 px-3 py-2 rounded-lg bg-[hsl(var(--bg-card))] border border-[hsl(var(--border))] text-xs text-[hsl(var(--text))]" onClick={copyLink} />
          <button onClick={copyLink} className="px-3 py-2 rounded-lg bg-[hsl(var(--accent))] text-white text-xs font-medium hover:brightness-110">
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}
