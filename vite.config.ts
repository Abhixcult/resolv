import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8')) as { version: string }
const appVersion = pkg.version || '1.0.1'

function hashDir(dir: string, hash: ReturnType<typeof createHash>) {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      hashDir(full, hash)
    } else {
      hash.update(name)
      hash.update(readFileSync(full))
    }
  }
}

function resolveBuildId(): string {
  const hash = createHash('sha256')
  hash.update(appVersion)
  hashDir(resolve(__dirname, 'src'), hash)
  return `${appVersion}-${hash.digest('hex').slice(0, 8)}`
}

const buildId = resolveBuildId()

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'resolv-version-manifest',
      closeBundle() {
        const outDir = resolve(__dirname, 'dist')
        const manifest = {
          version: appVersion,
          build: buildId,
          publishedAt: new Date().toISOString(),
          apkUrl: 'https://github.com/Abhixcult/resolv/releases/download/latest/Resolv.apk',
          notes: 'Partial numeric step progress, per-step unit steppers, Edit Resolution steps & mobile tabs, tabular progress popovers, Journal pop-up formatting & shortcuts, dynamic Vision in words, instant offline-ready cloud sync, and smooth mobile scrolling.',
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
    __APP_BUILD__: JSON.stringify(buildId),
    __APP_BUILT_AT__: JSON.stringify(Date.now()),
    __APP_VERSION__: JSON.stringify(appVersion),
  },
  base: './',
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase') || id.includes('node_modules/@firebase')) {
            return 'firebase'
          }
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'react-vendor'
          }
        },
      },
    },
  },
})
