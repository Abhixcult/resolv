export function notifySupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function permissionState(): 'granted' | 'denied' | 'default' | 'unsupported' {
  if (!notifySupported()) return 'unsupported'
  return Notification.permission
}

export async function askPermission(): Promise<'granted' | 'denied' | 'default' | 'unsupported'> {
  if (!notifySupported()) return 'unsupported'
  try {
    return await Notification.requestPermission()
  } catch {
    return permissionState()
  }
}

// Small monochrome-safe icon in the reminder colour, so system alerts match the theme.
function alertIcon(color?: string): string | undefined {
  const fill = color && /^#[0-9a-f]{3,8}$/i.test(color) ? color : '#b4532a'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${fill}"/><path d="M18 33l9 9 19-22" fill="none" stroke="#fffdf8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="32" r="27" fill="none" stroke="#fffdf8" stroke-opacity=".45" stroke-width="3"/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function showNotification(title: string, body: string, color?: string): void {
  try {
    if (permissionState() === 'granted') {
      const icon = alertIcon(color)
      new Notification(title, {
        body,
        tag: 'resolv-reminder',
        ...(icon ? { icon, badge: icon } : {}),
      })
    }
  } catch {
    // Some browsers block notifications; the in-app alarm still shows.
  }
}

export type CelebrationSound = 'progress' | 'step' | 'badge' | 'level' | 'resolution'

let shared: AudioContext | null = null
let master: GainNode | null = null

// Boost all sounds so they are easy to hear on phone speakers.
// The compressor stops loud parts from cracking.
const MASTER_GAIN = 4.2

function audio(): AudioContext | null {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    if (!shared) shared = new Ctor()
    if (!master) {
      const gain = shared.createGain()
      gain.gain.value = MASTER_GAIN
      const compressor = shared.createDynamicsCompressor()
      compressor.threshold.value = -10
      compressor.knee.value = 12
      compressor.ratio.value = 8
      compressor.attack.value = 0.003
      compressor.release.value = 0.2
      gain.connect(compressor)
      compressor.connect(shared.destination)
      master = gain
    }
    if (shared.state === 'suspended') void shared.resume()
    return shared
  } catch {
    return null
  }
}

// Call this from a click or key press so the browser lets sounds play later.
export function unlockAudio(): void {
  audio()
}

function tone(
  ctx: AudioContext,
  freq: number,
  at: number,
  dur: number,
  type: OscillatorType = 'sine',
  peak = 0.12,
  slideTo?: number,
): void {
  try {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, at)
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur)
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(peak, at + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    osc.connect(gain)
    gain.connect(master ?? ctx.destination)
    osc.start(at)
    osc.stop(at + dur + 0.05)
  } catch {
    // Ignore one bad note; the rest of the sound still plays.
  }
}

function sparkle(ctx: AudioContext, at: number): void {
  tone(ctx, 2093, at, 0.12, 'triangle', 0.035)
  tone(ctx, 2637, at + 0.06, 0.14, 'triangle', 0.03)
}

export type AlarmTone = 'chime' | 'bell' | 'sunrise' | 'urgent'

// Integrated alarm tones with stronger volume. Ignores errors if audio is blocked.
export function playChime(theme: 'category' | 'app' = 'category', alarmTone: AlarmTone = 'chime'): void {
  const ctx = audio()
  if (!ctx) return
  const t = ctx.currentTime + 0.02
  if (alarmTone === 'bell') {
    ;[880, 1108.73, 1318.5].forEach((freq, i) =>
      tone(ctx, freq, t + i * 0.14, 0.45, 'sine', 0.22),
    )
    return
  }
  if (alarmTone === 'sunrise') {
    ;[440, 554.37, 659.25, 880].forEach((freq, i) =>
      tone(ctx, freq, t + i * 0.12, 0.5, 'triangle', 0.2),
    )
    return
  }
  if (alarmTone === 'urgent') {
    ;[987.77, 1318.5, 987.77, 1318.5].forEach((freq, i) =>
      tone(ctx, freq, t + i * 0.15, 0.22, 'sawtooth', 0.14),
    )
    return
  }
  if (theme === 'app') {
    // A clear two-note check-in sound.
    tone(ctx, 587.33, t, 0.34, 'triangle', 0.2)
    tone(ctx, 783.99, t + 0.18, 0.46, 'triangle', 0.2)
    return
  }
  tone(ctx, 660, t, 0.38, 'triangle', 0.22)
  tone(ctx, 880, t + 0.22, 0.48, 'triangle', 0.22)
}

// Cheer sounds for completions, badges and level ups.
export function playCelebration(kind: CelebrationSound): void {
  const ctx = audio()
  if (!ctx) return
  const t = ctx.currentTime + 0.03

  if (kind === 'progress') {
    tone(ctx, 587.33, t, 0.16, 'triangle', 0.09)
    tone(ctx, 880, t + 0.09, 0.24, 'triangle', 0.09)
    return
  }

  if (kind === 'step') {
    ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, index) =>
      tone(ctx, freq, t + index * 0.085, 0.28, 'triangle', 0.11),
    )
    tone(ctx, 261.63, t, 0.42, 'triangle', 0.08)
    sparkle(ctx, t + 0.34)
    return
  }

  if (kind === 'badge') {
    ;[523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, index) =>
      tone(ctx, freq, t + index * 0.075, 0.3, 'triangle', 0.1),
    )
    tone(ctx, 1046.5, t + 0.42, 0.5, 'sine', 0.08)
    sparkle(ctx, t + 0.2)
    sparkle(ctx, t + 0.5)
    return
  }

  if (kind === 'level') {
    ;[523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach((freq, index) =>
      tone(ctx, freq, t + index * 0.07, 0.34, 'triangle', 0.1),
    )
    tone(ctx, 261.63, t, 0.8, 'triangle', 0.07)
    tone(ctx, 392, t, 0.8, 'triangle', 0.055)
    tone(ctx, 1046.5, t + 0.55, 0.7, 'sine', 0.08)
    tone(ctx, 1318.5, t + 0.55, 0.7, 'sine', 0.06)
    sparkle(ctx, t + 0.3)
    sparkle(ctx, t + 0.7)
    return
  }

  // Resolution fanfare.
  ;[523.25, 659.25, 783.99, 1046.5].forEach((freq, index) =>
    tone(ctx, freq, t + index * 0.13, 0.32, 'triangle', 0.12),
  )
  const chord = t + 0.55
  tone(ctx, 523.25, chord, 0.95, 'triangle', 0.065)
  tone(ctx, 659.25, chord, 0.95, 'triangle', 0.065)
  tone(ctx, 783.99, chord, 0.95, 'triangle', 0.065)
  tone(ctx, 1046.5, chord, 1.05, 'sine', 0.11)
  tone(ctx, 130.81, t, 1.2, 'triangle', 0.06)
  tone(ctx, 1568, t + 0.4, 0.35, 'sine', 0.05, 2093)
  sparkle(ctx, t + 0.95)
}

// High-intensity tap + chime felt on every completed habit, task, minor step or water glass.
export function tapFeedback(): void {
  try {
    const native = (
      window as unknown as {
        ResolvNative?: { vibrate?: (ms: number) => void; vibratePattern?: (csv: string) => void }
      }
    ).ResolvNative
    if (native?.vibratePattern) native.vibratePattern('160,60,180')
    else native?.vibrate?.(220)
    navigator.vibrate?.([160, 60, 180])
  } catch {
    // Ignore unsupported vibration.
  }
  try {
    const ctx = audio()
    if (ctx) {
      const t = ctx.currentTime + 0.01
      tone(ctx, 680, t, 0.08, 'triangle', 0.1, 940)
    }
  } catch {
    // Ignore audio errors.
  }
}

// High-intensity 2.5+ second phone vibration for celebrations, major steps, and alarms.
// Uses native Android VibratorManager waveform at full amplitude (255) plus navigator.vibrate.
export function buzz(pattern: number | number[]): void {
  try {
    const native = (
      window as unknown as {
        ResolvNative?: { vibrate?: (ms: number) => void; vibratePattern?: (csv: string) => void }
      }
    ).ResolvNative
    const wave =
      Array.isArray(pattern) && pattern.length >= 3
        ? [500, 80, 600, 80, 700, 80, 650]
        : [550, 80, 650, 80, 700, 80, 600]
    if (native?.vibratePattern) {
      native.vibratePattern(wave.join(','))
    } else {
      native?.vibrate?.(2600)
    }
    navigator.vibrate?.(wave)
  } catch {
    // Ignore unsupported vibration.
  }
}
