import type { NextConfig } from 'next';
import { fileURLToPath } from 'node:url';
import { companyPath, defaultCompany } from './src/lib/companies';

const config: NextConfig = {
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  async redirects() {
    return [{ source: '/', destination: companyPath(defaultCompany().slug), permanent: false }];
  },
};

export default config;
