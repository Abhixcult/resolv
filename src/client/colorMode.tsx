import { useEffect, useState } from 'react'

export type ColorMode = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'resolv:color-mode'
const LEGACY_KEY = 'stride:color-mode'

function readStoredMode(): ColorMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) ?? window.localStorage.getItem(LEGACY_KEY)
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw
  } catch {
    // ignore storage errors
  }
  return 'system'
}

function resolveMode(mode: ColorMode): 'light' | 'dark' {
  if (mode === 'light' || mode === 'dark') return mode
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

export function applyColorMode(mode: ColorMode): void {
  if (typeof document === 'undefined') return
  const resolved = resolveMode(mode)
  document.documentElement.setAttribute('data-color-mode', resolved)
  document.documentElement.setAttribute('data-color-pref', mode)
  document.documentElement.style.colorScheme = resolved
}

export function initColorMode(): void {
  applyColorMode(readStoredMode())
}

export function useColorMode(): [ColorMode, (next: ColorMode) => void] {
  const [mode, setModeState] = useState<ColorMode>(() => readStoredMode())

  useEffect(() => {
    applyColorMode(mode)
    if (mode !== 'system' || typeof window === 'undefined' || !window.matchMedia) return
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => applyColorMode('system')
    media.addEventListener?.('change', onChange)
    return () => media.removeEventListener?.('change', onChange)
  }, [mode])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return
      const next = readStoredMode()
      setModeState(next)
      applyColorMode(next)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setMode = (next: ColorMode) => {
    setModeState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
    applyColorMode(next)
  }

  return [mode, setMode]
}

export function ColorModeToggle({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useColorMode()
  const items: Array<{ id: ColorMode; label: string; title: string }> = [
    { id: 'light', label: 'Light', title: 'Light mode' },
    { id: 'dark', label: 'Dark', title: 'Dark mode' },
    { id: 'system', label: 'Device', title: 'Match device appearance' },
  ]

  return (
    <div
      className={`mode-toggle ${compact ? 'compact' : ''}`}
      role="group"
      aria-label="Color mode"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`mode-btn ${mode === item.id ? 'active' : ''}`}
          aria-pressed={mode === item.id}
          title={item.title}
          onClick={() => setMode(item.id)}
        >
          {item.id === 'light' && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
            </svg>
          )}
          {item.id === 'dark' && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a7 7 0 1 0 11 11Z" />
            </svg>
          )}
          {item.id === 'system' && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="4" width="18" height="12" rx="2" />
              <path d="M8 20h8M12 16v4" />
            </svg>
          )}
          {!compact && <span>{item.label}</span>}
        </button>
      ))}
    </div>
  )
}
