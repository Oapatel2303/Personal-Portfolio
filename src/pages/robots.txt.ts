import type { APIRoute } from 'astro';
import { home } from '../lib/paths';

export const GET: APIRoute = ({ site }) => new Response(
  `User-agent: *\nAllow: /\nSitemap: ${new URL(home + 'sitemap-index.xml', site)}\n`,
  { headers: { 'Content-Type': 'text/plain' } },
);
