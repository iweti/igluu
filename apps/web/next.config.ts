import type { NextConfig } from 'next';
import { fileURLToPath } from 'node:url';
import { companyPath } from './src/lib/companies';

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  async redirects() {
    if (process.env.IGLUU_PUBLIC_SITE) return [];
    const websites = {
      'studio-aurora': process.env.STUDIO_AURORA_URL,
      'aurora-jardins': process.env.AURORA_JARDINS_URL,
    };
    return [
      { source: '/', destination: '/login', permanent: false },
      { source: '/agendamento/:path*', destination: '/login', permanent: false },
      { source: '/empresas/:slug/admin/login', destination: '/login', permanent: false },
      { source: '/empresas/:slug/admin/senha', destination: '/senha', permanent: false },
      ...Object.entries(websites).flatMap(([slug, url]) =>
        url
          ? [{ source: companyPath(slug), destination: new URL(url).origin, permanent: false }]
          : [],
      ),
    ];
  },
};

export default config;
