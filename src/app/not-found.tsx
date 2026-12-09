import Link from 'next/link';
import { FiArrowLeft, FiSearch } from 'react-icons/fi';
import { LinkMark } from '@/components/SocialIcon';

export default function NotFound() {
  return (
    <main className="min-h-screen grid place-items-center px-4 py-12">
      <div className="panel w-full max-w-md p-8 text-center rise">
        <span className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-[0.875rem] bg-[hsl(var(--surface-2))] text-[hsl(var(--text-mute))]">
          <LinkMark className="h-6 w-6" />
        </span>
        <p className="eyebrow mb-3">404</p>
        <h1 className="font-display text-2xl mb-3">No profile at this address</h1>
        <p className="mb-7 text-sm text-[hsl(var(--text-mute))]">
          This handle hasn&apos;t been claimed yet. If it&apos;s yours, you can take it in about a
          minute.
        </p>
        <div className="grid gap-2">
          <Link href="/" className="btn btn-primary">
            Claim this handle <FiArrowLeft className="rotate-180" />
          </Link>
          <Link href="/dashboard" className="btn btn-ghost">
            <FiSearch /> Go to your dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}