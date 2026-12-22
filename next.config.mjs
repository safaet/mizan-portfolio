/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    '/**': ['./.v0-cms/**/*.md'],
    // voter roll JSON is read at runtime by the password-gated explorer
    '/voters': ['./data/voters/**/*.json'],
    '/api/voters/**': ['./data/voters/**/*.json'],
  },
}

export default nextConfig
