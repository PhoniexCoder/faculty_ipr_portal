import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = request.nextUrl;

  // Allow access to login and api routes
  if (pathname.startsWith('/api/auth') || pathname === '/login') {
    return NextResponse.next();
  }

  // Redirect to login if not authenticated
  if (!token && (pathname.startsWith('/dashboard') || pathname.startsWith('/admin') || pathname.startsWith('/submission'))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Check role-based access
  if (token) {
    // Faculty routes
    if ((pathname.startsWith('/dashboard') || pathname.startsWith('/submission')) && token.role !== 'Faculty') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }

    // Admin routes
    if (pathname.startsWith('/admin') && token.role !== 'Admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/submission/:path*', '/login'],
};
