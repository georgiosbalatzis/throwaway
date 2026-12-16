import { defineConfig } from 'vitest/config'

export default defineConfig({ test: { include: ['tests/unit/**/*.test.ts', 'src/lab/**/__tests__/**/*.test.ts'], alias: { '@': new URL('./src', import.meta.url).pathname } } })
