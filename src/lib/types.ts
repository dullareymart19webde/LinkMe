export const SOCIAL_KEYS = [
  'facebook',
  'instagram',
  'tiktok',
  'x',
  'youtube',
  'linkedin',
  'github',
  'telegram',
  'whatsapp',
  'customUrl',
] as const;

export type SocialKey = (typeof SOCIAL_KEYS)[number];

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  x?: string;
  youtube?: string;
  linkedin?: string;
  github?: string;
  telegram?: string;
  whatsapp?: string;
  customUrl?: string;
}

export interface UserProfile {
  uid: string;
  username: string;
  email: string;
  displayName: string;
  bio: string;
  socials: SocialLinks;
  updatedAt?: unknown;
}

export interface SocialPlatform {
  key: SocialKey;
  label: string;
  /** Brand colour, used for the tile on public profiles. */
  color: string;
  placeholder: string;
}

export const SOCIAL_PLATFORMS: readonly SocialPlatform[] = [
  { key: 'facebook', label: 'Facebook', color: '#1877F2', placeholder: 'https://facebook.com/yourpage' },
  { key: 'instagram', label: 'Instagram', color: '#E4405F', placeholder: 'https://instagram.com/yourhandle' },
  { key: 'tiktok', label: 'TikTok', color: '#111111', placeholder: 'https://tiktok.com/@yourhandle' },
  { key: 'x', label: 'X', color: '#111111', placeholder: 'https://x.com/yourhandle' },
  { key: 'youtube', label: 'YouTube', color: '#FF0000', placeholder: 'https://youtube.com/@yourchannel' },
  { key: 'linkedin', label: 'LinkedIn', color: '#0A66C2', placeholder: 'https://linkedin.com/in/yourname' },
  { key: 'github', label: 'GitHub', color: '#1F2937', placeholder: 'https://github.com/yourname' },
  { key: 'telegram', label: 'Telegram', color: '#0088CC', placeholder: 'https://t.me/yourhandle' },
  { key: 'whatsapp', label: 'WhatsApp', color: '#25D366', placeholder: 'https://wa.me/15551234567' },
  { key: 'customUrl', label: 'Website', color: '#6B7280', placeholder: 'https://yoursite.com' },
] as const;

export const SOCIAL_LABELS: Record<SocialKey, string> = SOCIAL_PLATFORMS.reduce(
  (acc, p) => ({ ...acc, [p.key]: p.label }),
  {} as Record<SocialKey, string>,
);

export function isSocialKey(key: string): key is SocialKey {
  return (SOCIAL_KEYS as readonly string[]).includes(key);
}

/** Only social entries that actually hold a URL. */
export function activeSocials(socials: SocialLinks | undefined | null): Array<[SocialKey, string]> {
  if (!socials) return [];
  return SOCIAL_KEYS.filter((key) => typeof socials[key] === 'string' && socials[key]!.length > 0).map(
    (key) => [key, socials[key]!] as [SocialKey, string],
  );
}