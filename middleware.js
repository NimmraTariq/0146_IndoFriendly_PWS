/**
 * Vercel Edge Middleware Gateway Baseline (UCP 2 CPMK 4).
 *
 * Responsibilities:
 *  - Attach a trace X-Request-Id header and baseline security headers.
 *  - Handle CORS preflight cleanly at the edge.
 *  - Pre-check Authorization Bearer presence on protected API prefixes
 *    (full JWT signature verification & RBAC run in Express middleware).
 */

const PUBLIC_PREFIXES = ['/api/v1/health', '/api/v1/auth/', '/api-docs'];

function isPublicPath(pathname) {
  if (pathname === '/') return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix));
}

export const config = {
  matcher: ['/api/v1/:path*', '/api-docs/:path*'],
};

export default function middleware(request) {
  const url = new URL(request.url);
  const requestId =
    request.headers.get('x-request-id') ||
    (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Request-Id',
        'X-Request-Id': requestId,
      },
    });
  }

  if (url.pathname.startsWith('/api/v1/') && !isPublicPath(url.pathname)) {
    const authHeader = request.headers.get('authorization') || '';
    if (!/^Bearer\s+\S+$/i.test(authHeader)) {
      return new Response(
        JSON.stringify({
          success: false,
          message: 'Missing or malformed Authorization header',
          data: null,
          errors: null,
        }),
        {
          status: 401,
          headers: {
            'Content-Type': 'application/json',
            'X-Request-Id': requestId,
          },
        }
      );
    }
  }

  return new Response(null, {
    headers: {
      'x-middleware-next': '1',
      'X-Request-Id': requestId,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    },
  });
}
