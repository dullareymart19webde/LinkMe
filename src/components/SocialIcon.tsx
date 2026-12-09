'use client';

import {
  FaFacebook,
  FaGithub,
  FaGlobe,
  FaInstagram,
  FaLinkedin,
  FaTelegram,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from 'react-icons/fa6';
import type { SocialKey } from '@/lib/types';

const ICONS: Record<SocialKey, React.ReactNode> = {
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

export function SocialIcon({ platform }: { platform: SocialKey }) {
  return <>{ICONS[platform]}</>;
}

/** Brand mark: a QR-ish glyph that reads as "one scan, every link". */
export function LinkMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" fill="currentColor" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.55" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" fill="currentColor" opacity="0.55" />
      <path
        d="M14 14h3v3h-3zM20 14h1M14 20h1M18 18h3v3h-3z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}