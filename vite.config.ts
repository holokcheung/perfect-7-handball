import { readFileSync } from 'node:fs'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { pack } from './src/data/pack'
import { policy, siteTags } from './src/ui/siteTags'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    // The same VITE_SITE_URL the app reads, from the shell or an .env file.
    { name: 'site-tags', transformIndexHtml: () => siteTags(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL) },
    // Only in the build, because the development server puts a script of its own into the page.
    { name: 'policy', apply: 'build', transformIndexHtml: () => [policy] },
    {
      name: 'pack-players',
      enforce: 'post',
      transform: (_, id) => (id.endsWith('/src/data/game.json') ? { code: pack(JSON.parse(readFileSync(id, 'utf8'))), map: null } : undefined),
    },
  ],
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { environment: 'node', include: ['src/**/*.test.{ts,tsx}'] },
}))
