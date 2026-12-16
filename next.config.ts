import type { NextConfig } from 'next'
import { deviceSizes, imageSizes } from './scripts/image-widths.mjs'

const basePath = process.env.BASE_PATH ?? ''

export default {
  agentRules: false,
  experimental: { agentUpgrade: false },
  output: 'export',
  trailingSlash: true,
  basePath,
  assetPrefix: basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { loader: 'custom', loaderFile: './src/image-loader.ts', deviceSizes, imageSizes },
} satisfies NextConfig
