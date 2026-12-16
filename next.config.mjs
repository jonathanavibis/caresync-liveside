/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'i.ibb.co' },
      { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
    ],
  },
  async rewrites() {
    const serverOrigin =
      process.env.API_SERVER_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://localhost:5000';

    return [
      {
        source: '/api/:path*',
        destination: `${serverOrigin.replace(/\/+$/, '')}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
