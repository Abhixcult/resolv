export type WeatherIcon = 'sun' | 'partly' | 'cloud' | 'rain' | 'snow' | 'storm' | 'fog'

export type Weather = {
  temp: number
  code: number
  label: string
  icon: WeatherIcon
  isDay: boolean
  city: string
}

const CACHE_KEY = 'stride:weather:v1'
const CACHE_MS = 30 * 60 * 1000

type Cached = { at: number; weather: Weather }

function describe(code: number): { label: string; icon: WeatherIcon } {
  if (code === 0) return { label: 'Clear sky', icon: 'sun' }
  if (code === 1) return { label: 'Mostly clear', icon: 'partly' }
  if (code === 2) return { label: 'Partly cloudy', icon: 'partly' }
  if (code === 3) return { label: 'Overcast', icon: 'cloud' }
  if (code === 45 || code === 48) return { label: 'Foggy', icon: 'fog' }
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: 'rain' }
  if (code >= 61 && code <= 67) return { label: 'Rain', icon: 'rain' }
  if (code >= 71 && code <= 77) return { label: 'Snow', icon: 'snow' }
  if (code >= 80 && code <= 82) return { label: 'Rain showers', icon: 'rain' }
  if (code === 85 || code === 86) return { label: 'Snow showers', icon: 'snow' }
  if (code >= 95) return { label: 'Thunderstorm', icon: 'storm' }
  return { label: 'Fair', icon: 'partly' }
}

function position(timeoutMs: number): Promise<{ lat: number; lon: number; city: string } | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return resolve(null)
    let settled = false
    const done = (value: { lat: number; lon: number; city: string } | null) => {
      if (settled) return
      settled = true
      resolve(value)
    }
    const timer = setTimeout(() => done(null), timeoutMs)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        clearTimeout(timer)
        done({ lat: pos.coords.latitude, lon: pos.coords.longitude, city: '' })
      },
      () => {
        clearTimeout(timer)
        done(null)
      },
      { timeout: timeoutMs, maximumAge: 15 * 60 * 1000 },
    )
  })
}

async function approximate(): Promise<{ lat: number; lon: number; city: string } | null> {
  try {
    const response = await fetch('https://ipapi.co/json/')
    if (!response.ok) return null
    const data = (await response.json()) as {
      latitude?: number
      longitude?: number
      city?: string
    }
    if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') return null
    return { lat: data.latitude, lon: data.longitude, city: data.city ?? '' }
  } catch {
    return null
  }
}

export async function loadWeather(): Promise<Weather | null> {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (raw) {
      const cached = JSON.parse(raw) as Cached
      if (Date.now() - cached.at < CACHE_MS) return cached.weather
    }
  } catch {
    // Ignore storage errors.
  }
  const place = (await position(6000)) ?? (await approximate())
  if (!place) return null
  try {
    const url =
      'https://api.open-meteo.com/v1/forecast?latitude=' +
      place.lat.toFixed(3) +
      '&longitude=' +
      place.lon.toFixed(3) +
      '&current=temperature_2m,weather_code,is_day'
    const response = await fetch(url)
    if (!response.ok) return null
    const data = (await response.json()) as {
      current?: { temperature_2m?: number; weather_code?: number; is_day?: number }
    }
    if (typeof data.current?.temperature_2m !== 'number') return null
    const code = data.current.weather_code ?? 0
    const info = describe(code)
    const weather: Weather = {
      temp: Math.round(data.current.temperature_2m),
      code,
      label: info.label,
      icon: info.icon,
      isDay: data.current.is_day !== 0,
      city: place.city,
    }
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), weather }))
    } catch {
      // Ignore storage errors.
    }
    return weather
  } catch {
    return null
  }
}
