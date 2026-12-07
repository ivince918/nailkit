export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol === 'http:') { url.protocol = 'https:'; return Response.redirect(url.toString(), 301); }
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return Response.json({ error: 'Website preview only. Online appointment requests and staff access are not available.' }, { status: 503, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
    const response = await env.ASSETS.fetch(request);
    const result = new Response(response.body, response);
    result.headers.set('X-Robots-Tag', 'noindex, nofollow');
    // Caching: hashed build files never change, so browsers keep them for a year. Photos, fonts and art keep their
    // names when replaced, so they are cached for a week and refreshed in the background. Pages always revalidate.
    if (response.ok) {
      if (url.pathname.startsWith('/assets/')) result.headers.set('Cache-Control', 'public, max-age=31536000, immutable');
      else if (/^\/(web|fonts|art|photos|client-photos|media)\//.test(url.pathname) || /\.(svg|ico|webp|png|jpg|woff2)$/.test(url.pathname)) result.headers.set('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
    }
    result.headers.set('X-Content-Type-Options', 'nosniff');
    result.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    return result;
  }
};
