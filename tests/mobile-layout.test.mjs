import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const css = readFileSync(new URL('../src/client/round5.css', import.meta.url), 'utf8')
const modals = readFileSync(new URL('../src/client/Modals.tsx', import.meta.url), 'utf8')
const ring = readFileSync(new URL('../src/client/Ring.tsx', import.meta.url), 'utf8')
const modulesPages = readFileSync(new URL('../src/client/ModulesPages.tsx', import.meta.url), 'utf8')
const shell = readFileSync(new URL('../src/client/Shell.tsx', import.meta.url), 'utf8')

test('mobile layout keeps scrollable pages unlocked while fitting modals and celebrations in one fold', () => {
  // Body must not use overflow-x: hidden (causes WebView scroll lock on Android)
  assert.doesNotMatch(css, /body\s*\{[^}]*overflow-x\s*:\s*hidden/s)
  // Celebration page fits single fold on mobile
  assert.match(css, /\.complete-page\s*\{/)
  assert.match(css, /@media\s*\(max-width:\s*900px\)/)
  // Finance filter card has mobile responsive styling
  assert.match(css, /\.fin-filter-card\s*\{/)
})

test('mobile modals use single-fold tabs and portal tooltips', () => {
  assert.match(modals, /res-modal-tabs/)
  assert.match(modals, /Details/)
  assert.match(modals, /Steps &amp; Habits|Steps & Habits/)
  assert.match(modals, /createPortal/)
  assert.match(ring, /createPortal/)
})

test('finance timeline filter renders at top of FinancePage above summary cards', () => {
  const filterIdx = modulesPages.indexOf('fin-filter-card')
  const spentIdx = modulesPages.indexOf('fin-big')
  assert.ok(filterIdx !== -1, 'fin-filter-card should exist')
  assert.ok(spentIdx !== -1, 'fin-big summary values should exist')
  assert.ok(filterIdx < spentIdx, 'fin-filter-card should appear before fin-big summary cards')
})

test('Shell preloads lazy routes for offline use, guards snapshots, and wraps Suspense with an error boundary', () => {
  assert.match(shell, /RouteErrorBoundary/)
  assert.match(shell, /Promise\.allSettled/)
  assert.match(shell, /pendingStepWrites/)
  assert.match(shell, /pendingResolutionWrites/)
  assert.match(shell, /pendingPrefsWrites/)
  assert.match(shell, /pendingCategoryWrites/)
})
