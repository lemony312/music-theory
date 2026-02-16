/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  // basePath is set dynamically via NEXT_PUBLIC_BASE_PATH env var in GitHub Actions
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  images: {
    unoptimized: true,
  },
}

export default nextConfig



