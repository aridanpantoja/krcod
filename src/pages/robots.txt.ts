export const GET = () =>
  new Response(
    `User-agent: *\nAllow: /\nDisallow: /ingest/\n\n# Buscadores de IA são bem-vindos: o KRCOD é público e gratuito.\nUser-agent: GPTBot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Google-Extended\nAllow: /\n\nSitemap: https://krcod.com/sitemap-index.xml\n`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
