import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Route protection for /dashboard.
 *
 * Firebase Auth persists its session in the browser (IndexedDB), not in a
 * cookie, so there is no server-readable token to check here. The dashboard
 * guards itself client-side via AuthContext; this proxy only short-circuits
 * the obviously-unauthenticated case to avoid a flash of the editor.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/dashboard')) {
    const hasSessionHint =
      request.cookies.has('__session') || request.headers.get('cookie')?.includes('firebase') || false;

    if (!hasSessionHint) {
      const url = new URL('/', request.url);
      url.searchParams.set('next', pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
