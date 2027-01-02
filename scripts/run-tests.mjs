import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'

const outFile = '.tmp-test.mjs'
const isWin = process.platform === 'win32'
const npxBin = isWin ? 'npx.cmd' : 'npx'

try {
  execFileSync(
    npxBin,
    [
      'rolldown',
      'tests/resolution-progress.test.ts',
      '--format',
      'esm',
      '--external',
      'node:test',
      '--external',
      'node:assert/strict',
      '--file',
      outFile,
    ],
    { stdio: 'inherit', shell: isWin },
  )
  execFileSync(process.execPath, ['--test', outFile, 'tests/mobile-layout.test.mjs'], {
    stdio: 'inherit',
  })
} finally {
  rmSync(outFile, { force: true })
}
