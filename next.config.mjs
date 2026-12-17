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
      { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
    ],
  },
  async rewrites() {
    const serverOrigin =
      process.env.API_SERVER_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'https://caresync-backend-one.vercel.app';

    return [
      {
        source: '/api/:path*',
        destination: `${serverOrigin.replace(/\/+$/, '')}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
