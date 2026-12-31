import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8')) as { version: string }
const appVersion = pkg.version || '1.0.1'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'resolv-version-manifest',
      closeBundle() {
        const outDir = resolve(__dirname, 'dist')
        const manifest = {
          version: appVersion,
          build: appVersion,
          publishedAt: new Date().toISOString(),
          apkUrl: 'https://github.com/Abhixcult/resolv/releases/download/latest/Resolv.apk',
          notes: 'Dynamic sun & sky weather, ultra-slow hero motion, and light/dark UI fixes.',
        }
        try {
          writeFileSync(resolve(outDir, 'version.json'), JSON.stringify(manifest, null, 2))
        } catch {
          // Ignore during dev or non-build runs
        }
      },
    },
  ],
  define: {
    __APP_BUILD__: JSON.stringify(appVersion),
  },
  base: './',
})
