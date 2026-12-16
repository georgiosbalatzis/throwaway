import type { NextConfig } from 'next'

export default {
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: { remotePatterns: [], formats: ['image/avif', 'image/webp'] },
} satisfies NextConfig
