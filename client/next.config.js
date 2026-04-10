/** @type {import('next').NextConfig} */
const nextConfig = {
  // proxy api calls to the backend during development
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://server:5000/api/:path*',
      },
    ];
  },
};

module.exports = nextConfig;
