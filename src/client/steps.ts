// Step counter helper: supports manual lump-sum logging and live motion-based step detection
// on mobile browsers and Capacitor Android APK when permission is granted.

type StepCallback = (deltaSteps: number) => void

let listening = false
let lastPeakAt = 0
let prevMag = 9.8
let handlerRef: ((e: DeviceMotionEvent) => void) | null = null

export function isMotionSupported(): boolean {
  return typeof window !== 'undefined' && 'DeviceMotionEvent' in window
}

export async function startAutoSteps(onStep: StepCallback): Promise<boolean> {
  if (!isMotionSupported()) return false
  const dm = DeviceMotionEvent as unknown as { requestPermission?: () => Promise<string> }
  if (typeof dm.requestPermission === 'function') {
    try {
      const perm = await dm.requestPermission()
      if (perm !== 'granted') return false
    } catch {
      return false
    }
  }
  if (listening) return true
  listening = true
  handlerRef = (event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity ?? event.acceleration
    if (!acc) return
    const x = acc.x ?? 0
    const y = acc.y ?? 0
    const z = acc.z ?? 0
    const mag = Math.sqrt(x * x + y * y + z * z)
    const now = Date.now()
    // Peak detection with ~320ms debounce for walking cadence
    if (prevMag <= 11.4 && mag > 11.4 && now - lastPeakAt > 320) {
      lastPeakAt = now
      onStep(1)
    }
    prevMag = mag
  }
  window.addEventListener('devicemotion', handlerRef)
  return true
}

export function stopAutoSteps(): void {
  if (handlerRef && typeof window !== 'undefined') {
    window.removeEventListener('devicemotion', handlerRef)
  }
  handlerRef = null
  listening = false
}

export function isAutoStepsActive(): boolean {
  return listening
}
