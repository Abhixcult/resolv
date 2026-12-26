import { useEffect, useState } from 'react'

export type ColorMode = 'system' | 'light' | 'dark'

const STORAGE_KEY = 'stride:color-mode'

function readStoredMode(): ColorMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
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
  // ... (full implementation in local repo)
  return null
}
