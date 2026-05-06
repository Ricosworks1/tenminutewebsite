/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@tenminutecv/cv-engine'],
  experimental: {
    serverComponentsExternalPackages: ['puppeteer', 'puppeteer-core', '@sparticuz/chromium-min', '@prisma/client', 'prisma'],
  },
};

module.exports = nextConfig;
