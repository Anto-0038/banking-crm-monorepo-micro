import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/transaksi/:path*',
        destination:
          //'https://undergo-prism-grout.ngrok-free.dev/transaksi/:path*',
          'http://localhost:3002/api/transaksi/:path*',
      },
    ];
  },
};

export default nextConfig;
