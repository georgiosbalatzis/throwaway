import type { NextConfig } from 'next'

const basePath = process.env.BASE_PATH ?? ''

export default {
  agentRules: false,
  experimental: { agentUpgrade: false },
  output: 'export',
  trailingSlash: true,
  basePath,
  assetPrefix: basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
} satisfies NextConfig
