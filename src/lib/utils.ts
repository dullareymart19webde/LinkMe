export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_]{3,20}$/.test(username);
}

export function isValidGmail(email: string): boolean {
  return /^[^\s@]+@gmail\.com$/.test(email);
}

export function isValidPassword(password: string): { valid: boolean; score: number } {
  if (password.length < 8) return { valid: false, score: 1 };
  let score = 1;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return { valid: score >= 4, score };
}

export function normalizeUrl(url: string): string {
  let trimmed = url.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = 'https://' + trimmed;
  }
  return trimmed;
}

export const SOCIAL_CONFIG: Record<string, { label: string; color: string }> = {
  facebook: { label: 'Facebook', color: '#1877F2' },
  instagram: { label: 'Instagram', color: '#E4405F' },
  tiktok: { label: 'TikTok', color: '#000000' },
  x: { label: 'X (Twitter)', color: '#000000' },
  youtube: { label: 'YouTube', color: '#FF0000' },
  linkedin: { label: 'LinkedIn', color: '#0A66C2' },
  github: { label: 'GitHub', color: '#1F2937' },
  telegram: { label: 'Telegram', color: '#0088CC' },
  whatsapp: { label: 'WhatsApp', color: '#25D366' },
  customUrl: { label: 'Website', color: '#6B7280' },
} as const;
