import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/transaksi/:path*',
        destination:
          'https://undergo-prism-grout.ngrok-free.dev/transaksi/:path*',
        // PERBAIKAN KRISITIAL: Melewati halaman peringatan Ngrok secara otomatis
        headers: [
          {
            key: 'ngrok-skip-browser-warning',
            value: 'true',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
