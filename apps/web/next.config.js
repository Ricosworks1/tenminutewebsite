/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@tenminutecv/cv-engine'],
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  experimental: {
    serverComponentsExternalPackages: ['puppeteer', 'puppeteer-core', '@sparticuz/chromium-min', '@prisma/client', 'prisma'],
  },
};

module.exports = nextConfig;
