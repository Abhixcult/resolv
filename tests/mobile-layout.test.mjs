import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..')
const distDir = existsSync(path.join(rootDir, 'dist', 'index.html'))
  ? path.join(rootDir, 'dist')
  : path.join(rootDir, 'docs')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
}

function findBrowserExecutable() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH
  }
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ]
  return candidates.find((p) => existsSync(p)) ?? null
}

function startStaticServer(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0]
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '')
      const filePath = path.join(dir, rel)
      if (!filePath.startsWith(dir) || !existsSync(filePath)) {
        res.writeHead(404)
        res.end('Not found')
        return
      }
      const ext = path.extname(filePath)
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
      res.end(readFileSync(filePath))
    })
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      resolve({ server, port: addr.port })
    })
  })
}

async function launchBrowser() {
  const exe = findBrowserExecutable()
  assert.ok(exe, 'A headless Chromium/Chrome/Edge executable must be installed to run mobile layout tests')
  const userDataDir = mkdtempSync(path.join(os.tmpdir(), 'resolv-cdp-'))
  const proc = spawn(
    exe,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  )

  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timed out waiting for DevTools WebSocket')), 15000)
    let buf = ''
    proc.stderr.on('data', (chunk) => {
      buf += chunk.toString()
      const match = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/)
      if (match) {
        clearTimeout(timer)
        resolve(match[1])
      }
    })
    proc.once('exit', (code) => {
      clearTimeout(timer)
      reject(new Error(`Browser exited early with code ${code}`))
    })
  })

  const ws = new WebSocket(wsUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true })
    ws.addEventListener('error', reject, { once: true })
  })

  let nextId = 1
  const pending = new Map()
  const events = new Map()

  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data)
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id)
      pending.delete(msg.id)
      if (msg.error) reject(new Error(msg.error.message))
      else resolve(msg.result)
    } else if (msg.method && events.has(msg.method)) {
      for (const fn of events.get(msg.method)) fn(msg.params, msg.sessionId)
    }
  })

  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = nextId++
      pending.set(id, { resolve, reject })
      ws.send(JSON.stringify(sessionId ? { id, method, params, sessionId } : { id, method, params }))
    })

  const on = (method, fn) => {
    if (!events.has(method)) events.set(method, [])
    events.get(method).push(fn)
  }

  return {
    send,
    on,
    close: async () => {
      try {
        ws.close()
      } catch {}
      const exited = new Promise((resolve) => {
        if (proc.exitCode !== null || proc.killed) return resolve()
        proc.once('exit', resolve)
        setTimeout(resolve, 1500)
      })
      proc.kill()
      await exited
      try {
        rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
      } catch {}
    },
  }
}

test('headless mobile viewport check: single-fold layout, no overflow/clipping, fast-scroll paint, and offline lazy chunks', async () => {
  const { server, port } = await startStaticServer(distDir)
  const browser = await launchBrowser()

  try {
    const { targetInfos } = await browser.send('Target.getTargets')
    const pageTarget = targetInfos.find((t) => t.type === 'page') ?? targetInfos[0]
    const { sessionId } = await browser.send('Target.attachToTarget', {
      targetId: pageTarget.targetId,
      flatten: true,
    })

    await browser.send('Page.enable', {}, sessionId)
    await browser.send('Runtime.enable', {}, sessionId)
    await browser.send('Network.enable', {}, sessionId)
    await browser.send(
      'Emulation.setDeviceMetricsOverride',
      { width: 390, height: 844, deviceScaleFactor: 2, mobile: true },
      sessionId,
    )

    const loaded = new Promise((resolve) => {
      browser.on('Page.loadEventFired', (_, sid) => {
        if (sid === sessionId) resolve()
      })
    })
    await browser.send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html` }, sessionId)
    await loaded

    // Wait for React root to mount
    await browser.send(
      'Runtime.evaluate',
      {
        expression: `new Promise((resolve, reject) => {
          const start = Date.now()
          const tick = () => {
            const root = document.getElementById('root')
            if (root && root.children.length > 0) return resolve(true)
            if (Date.now() - start > 8000) return reject(new Error('Root did not render'))
            requestAnimationFrame(tick)
          }
          tick()
        })`,
        awaitPromise: true,
      },
      sessionId,
    )

    const layoutCheck = await browser.send(
      'Runtime.evaluate',
      {
        expression: `(() => {
          const root = document.getElementById('root')
          const bodyStyle = getComputedStyle(document.body)
          const docOverflow = document.documentElement.scrollWidth - window.innerWidth
          const cards = [...document.querySelectorAll('.card, .bento-card, .signin-card, .auth-card')]
          const clippedCards = cards
            .map((el) => {
              const r = el.getBoundingClientRect()
              return { left: r.left, right: r.right, width: r.width, opacity: getComputedStyle(el).opacity }
            })
            .filter((r) => r.width > 0 && (r.left < -1 || r.right > window.innerWidth + 1 || r.opacity !== '1'))
          const ambientSpans = [...document.querySelectorAll('.ambient span')]
          const blurredAmbient = ambientSpans.filter((s) => getComputedStyle(s).filter !== 'none').length
          return {
            innerWidth: window.innerWidth,
            innerHeight: window.innerHeight,
            scrollWidth: document.documentElement.scrollWidth,
            docOverflow,
            bodyOverflowX: bodyStyle.overflowX,
            rootHeight: root ? root.getBoundingClientRect().height : 0,
            clippedCards,
            blurredAmbient,
          }
        })()`,
        returnByValue: true,
      },
      sessionId,
    )

    const info = layoutCheck.result.value
    assert.ok(info.docOverflow <= 1, `Expected no horizontal overflow on mobile, got ${info.docOverflow}px`)
    assert.notEqual(info.bodyOverflowX, 'hidden', 'body must not set overflow-x: hidden (WebView scroll lock)')
    assert.equal(info.clippedCards.length, 0, `Expected no clipped/hidden cards, got ${JSON.stringify(info.clippedCards)}`)
    assert.equal(info.blurredAmbient, 0, 'Ambient orbs must not use expensive CSS filter: blur during scroll')

    // Preload all built lazy route chunks while online, then go offline and verify they still load cleanly
    const assetFiles = readdirSync(path.join(distDir, 'assets')).filter(
      (f) =>
        f.endsWith('.js') &&
        /^(CalendarPage|GoalsPage|VisionPage|ModulesPages|CategoryPage|Completion|Awards|Settings|Tour|Invite)-/.test(f),
    )
    assert.ok(assetFiles.length >= 8, `Expected secondary route chunks in ${distDir}/assets, found ${assetFiles.length}`)

    const preloadResult = await browser.send(
      'Runtime.evaluate',
      {
        expression: `Promise.all(${JSON.stringify(assetFiles)}.map((f) => import('./assets/' + f).then((m) => Object.keys(m).length > 0)))`,
        awaitPromise: true,
        returnByValue: true,
      },
      sessionId,
    )
    assert.ok(preloadResult.result.value.every(Boolean), 'All lazy route chunks must import cleanly online')

    await browser.send(
      'Network.emulateNetworkConditions',
      { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 },
      sessionId,
    )

    const offlineResult = await browser.send(
      'Runtime.evaluate',
      {
        expression: `Promise.all(${JSON.stringify(assetFiles)}.map((f) => import('./assets/' + f).then((m) => Object.keys(m).length > 0)))`,
        awaitPromise: true,
        returnByValue: true,
      },
      sessionId,
    )
    assert.ok(offlineResult.result.value.every(Boolean), 'Preloaded lazy route chunks must still resolve offline')

    // Fast-scroll check: jump scroll position and ensure visible cards remain opacity: 1
    const scrollCheck = await browser.send(
      'Runtime.evaluate',
      {
        expression: `(() => {
          window.scrollTo(0, 600)
          const hidden = [...document.querySelectorAll('.card, .bento-card, .signin-card, .auth-card, .page')]
            .filter((el) => getComputedStyle(el).opacity === '0')
            .length
          window.scrollTo(0, 0)
          return { hidden }
        })()`,
        returnByValue: true,
      },
      sessionId,
    )
    assert.equal(scrollCheck.result.value.hidden, 0, 'No cards or pages should flash opacity: 0 on fast scroll')
  } finally {
    await browser.close()
    server.close()
  }
})
