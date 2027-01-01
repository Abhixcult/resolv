export type VersionManifest = {
  version?: string
  build?: string
  publishedAt?: string
  apkUrl?: string
  notes?: string
}

export const CURRENT_VERSION = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : ''
export const CURRENT_BUILD = typeof __APP_BUILD__ === 'string' ? __APP_BUILD__ : ''
const BUILT_AT = typeof __APP_BUILT_AT__ === 'number' ? __APP_BUILT_AT__ : 0

export const RAW_APK_URL = 'https://github.com/Abhixcult/resolv/releases/download/latest/Resolv.apk'
export const VERSION_URL = 'https://abhixcult.github.io/resolv/version.json'

type NativeBridge = {
  getAppVersion?: () => string
  openExternal?: (url: string) => void
  shareText?: (title: string, text: string, url: string) => void
}

export function nativeBridge(): NativeBridge | null {
  return (
    (window as unknown as { ResolvNative?: NativeBridge }).ResolvNative ?? null
  )
}

export function isNativeApp(): boolean {
  return Boolean(
    (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.(),
  )
}

/** Installed Android app version name, or the web version. */
export function installedVersion(): string {
  try {
    const fromNative = nativeBridge()?.getAppVersion?.()
    if (fromNative && fromNative.trim()) return fromNative.trim()
  } catch {
    // Ignore bridge read errors.
  }
  return CURRENT_VERSION || '1.0.0'
}

export async function fetchLatestVersion(): Promise<VersionManifest | null> {
  try {
    const res = await fetch(`${VERSION_URL}?t=${Date.now()}`, { cache: 'no-store' })
    if (!res.ok) return null
    return (await res.json()) as VersionManifest
  } catch {
    return null
  }
}

export function hasNewBuild(remote: VersionManifest): boolean {
  if (!remote.build || !CURRENT_BUILD) return false
  if (remote.build === CURRENT_BUILD) return false
  const remoteTime = remote.publishedAt ? Date.parse(remote.publishedAt) : 0
  if (BUILT_AT && remoteTime && remoteTime <= BUILT_AT) return false
  return true
}

/** Open the APK download in the browser, or reload the web app to update. */
export function openUpdate(apkUrl?: string): void {
  if (isNativeApp()) {
    const url = apkUrl || RAW_APK_URL
    const bridge = nativeBridge()
    if (bridge?.openExternal) {
      bridge.openExternal(url)
      return
    }
    window.open(url, '_system') || (window.location.href = url)
    return
  }
  const url = new URL(window.location.href)
  url.searchParams.delete('v')
  if (url.toString() !== window.location.href) {
    window.location.replace(url.toString())
  } else {
    window.location.reload()
  }
}
