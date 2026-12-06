import type { APIRoute } from 'astro';
import { release } from '../data/release';

export const GET: APIRoute = ({ site }) =>
  new Response(
    release
      ? `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`
      : // private concept: nothing is crawled until publication is authorised
        'User-agent: *\nDisallow: /\n',
    { headers: { 'content-type': 'text/plain; charset=utf-8' } },
  );
