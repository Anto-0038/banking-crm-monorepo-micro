import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/transaksi/:path*',
        destination:
          'https://undergo-prism-grout.ngrok-free.dev/transaksi/:path*',
      },
    ];
  },
};

export default nextConfig;
