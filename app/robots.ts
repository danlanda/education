import type { MetadataRoute } from 'next';

// 🔎 מנועי חיפוש: דפי הציבור פתוחים; המשחק, אזור ההורים וה־API – לא
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/play', '/api', '/auth', '/onboarding', '/start'] }],
    sitemap: 'https://shomreizman.com/sitemap.xml',
  };
}
