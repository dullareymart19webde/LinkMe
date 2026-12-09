import { FiPlus } from 'react-icons/fi';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[hsl(var(--bg))] px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-[hsl(var(--accent))]/10 flex items-center justify-center text-3xl">
          <FiPlus />
        </div>
        <h1 className="text-2xl font-bold mb-2">404</h1>
        <p className="text-[hsl(var(--text-muted))] mb-6">Page not found</p>
        <a href="/" className="btn btn-primary inline-flex items-center gap-2">
          <FiPlus /> Go home
        </a>
      </div>
    </div>
  );
}
