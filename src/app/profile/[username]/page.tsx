import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { FiArrowLeft, FiArrowUpRight, FiGrid } from 'react-icons/fi';
import { getProfileByUsername, type UserProfile } from '@/lib/auth';
import { SocialIcon } from '@/components/SocialIcon';
import { SOCIAL_LABELS, SOCIAL_PLATFORMS } from '@/lib/types';
import { ProfileQr } from './ProfileQr';

export const dynamic = 'force-dynamic';

async function loadProfile(username: string): Promise<UserProfile | null> {
  try {
    return await getProfileByUsername(username);
  } catch {
    // A Firestore hiccup should read as "not found", never a crash page.
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await loadProfile(username);

  if (!profile) {
    return { title: `@${username} · LinkMe`, robots: { index: false, follow: false } };
  }

  const name = profile.displayName || profile.username;
  const description = profile.bio || `All of ${name}'s links, one QR code away.`;
  const active = SOCIAL_PLATFORMS.filter((p) => profile.socials[p.key]);

  return {
    title: `${name} (@${profile.username}) · LinkMe`,
    description,
    robots: { index: true, follow: true },
    openGraph: {
      title: `${name} · @${profile.username}`,
      description,
      type: 'profile',
      username: profile.username,
    },
    twitter: {
      card: 'summary',
      title: `${name} · @${profile.username}`,
      description,
    },
    other: {
      'linkme:links': String(active.length),
    },
  };
}

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const profile = await loadProfile(username);

  if (!profile) notFound();

  const active = SOCIAL_PLATFORMS.filter((p) => profile.socials[p.key]);
  const initial = (profile.displayName || profile.username).slice(0, 1).toUpperCase();

  return (
    <main className="min-h-screen px-4 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="btn btn-quiet mb-6 !-ml-3">
          <FiArrowLeft /> LinkMe
        </Link>

        <article className="panel overflow-hidden rise">
          {/* The QR plate is the hero — it is the whole point of the page. */}
          <header className="border-b border-[hsl(var(--line))] px-6 pt-8 pb-7 text-center">
            <span
              aria-hidden="true"
              className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-[1.125rem] bg-[hsl(var(--signal))] text-2xl font-bold text-white"
            >
              {initial}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl mb-1.5">
              {profile.displayName || `@${profile.username}`}
            </h1>
            <p className="font-mono text-sm text-[hsl(var(--text-mute))] mb-4">@{profile.username}</p>
            {profile.bio && (
              <p className="mx-auto max-w-sm text-sm leading-relaxed text-[hsl(var(--text-mute))]">
                {profile.bio}
              </p>
            )}
          </header>

          <div className="px-6 py-7">
            {active.length > 0 ? (
              <ul className="grid gap-2.5">
                {active.map((p, i) => (
                  <li key={p.key} className="rise" style={{ animationDelay: `${120 + i * 45}ms` }}>
                    <a
                      className="link-plate"
                      href={profile.socials[p.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="link-plate__glyph" style={{ backgroundColor: p.color }}>
                        <SocialIcon platform={p.key} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{SOCIAL_LABELS[p.key]}</span>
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
              <p className="panel-inset p-5 text-center text-sm text-[hsl(var(--text-mute))]">
                @{profile.username} hasn&apos;t added any links yet.
              </p>
            )}
          </div>

          <footer className="border-t border-[hsl(var(--line))] px-6 py-7">
            <ProfileQr username={profile.username} displayName={profile.displayName || profile.username} />
          </footer>
        </article>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-[hsl(var(--text-faint))]">
          <FiGrid /> Made with LinkMe — claim your own handle
        </p>
      </div>
    </main>
  );
}