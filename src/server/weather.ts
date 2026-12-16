const OPEN_METEO_FORECAST_URL = 'https://api.open-meteo.com/v1/forecast'
const OPEN_METEO_URL = 'https://open-meteo.com/'
const CC_BY_4_LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/'
const TIME_ZONE = 'Asia/Tokyo'
const MAX_CACHE_ENTRIES = 256

export type WeatherLocation = {
  latitude: number
  longitude: number
  elevationMeters?: number
}

export type WeatherDay = {
  date: string
  weatherCode: number
  temperatureMinC: number
  temperatureMaxC: number
  precipitationProbabilityMax?: number
  sunrise?: string
  sunset?: string
}

export type WeatherForecast = {
  timeZone: typeof TIME_ZONE
  location: {
    latitude: number
    longitude: number
    elevationMeters?: number
  }
  current: {
    observedAt: string
    temperatureC: number
    apparentTemperatureC: number
    weatherCode: number
    windSpeedMps: number
    windGustMps: number
  }
  days: WeatherDay[]
  fetchedAt: string
  attribution: {
    providerName: 'Open-Meteo'
    providerUrl: string
    licenseUrl: string
  }
}

export type WeatherUnavailableReason = 'invalid-location' | 'unavailable' | 'invalid-response'

export class WeatherUnavailableError extends Error {
  readonly reason: WeatherUnavailableReason

  constructor(reason: WeatherUnavailableReason) {
    super('Weather information is unavailable.')
    this.name = 'WeatherUnavailableError'
    this.reason = reason
  }
}

type FetchImplementation = typeof fetch

type WeatherServiceOptions = {
  fetch?: FetchImplementation
  now?: () => Date
  cacheTtlMs?: number
  timeoutMs?: number
  /**
   * Keep this disabled for long-lived Worker module state. A pending promise
   * belongs to the request that created it and cannot safely be awaited by a
   * later Worker request.
   */
  coalesceInFlight?: boolean
}

type OpenMeteoResponse = {
  latitude: number
  longitude: number
  elevation?: number
  current: {
    time: string
    temperature_2m: number
    apparent_temperature: number
    weather_code: number
    wind_speed_10m: number
    wind_gusts_10m: number
  }
  daily: {
    time: string[]
    weather_code: number[]
    temperature_2m_min: number[]
    temperature_2m_max: number[]
    precipitation_probability_max?: (number | null)[]
    sunrise?: (string | null)[]
    sunset?: (string | null)[]
  }
}

type CachedForecast = {
  expiresAt: number
  forecast: WeatherForecast
}

export function createWeatherService(options: WeatherServiceOptions = {}) {
  const fetchImplementation = options.fetch ?? fetch
  const now = options.now ?? (() => new Date())
  const cacheTtlMs = options.cacheTtlMs ?? 5 * 60 * 1000
  const timeoutMs = options.timeoutMs ?? 5_000
  const coalesceInFlight = options.coalesceInFlight ?? true
  const cache = new Map<string, CachedForecast>()
  const pending = new Map<string, Promise<WeatherForecast>>()

  return async function getForecast(location: WeatherLocation): Promise<WeatherForecast> {
    assertValidLocation(location)

    const key = locationKey(location)
    const cached = cache.get(key)
    if (cached && cached.expiresAt > now().getTime()) {
      return cached.forecast
    }
    if (cached) {
      cache.delete(key)
    }

    if (coalesceInFlight) {
      const existingRequest = pending.get(key)
      if (existingRequest) {
        return existingRequest
      }
    }

    const request = fetchForecast(location, fetchImplementation, now, timeoutMs)
      .then((forecast) => {
        while (cache.size >= MAX_CACHE_ENTRIES) {
          const oldestKey = cache.keys().next().value
          if (oldestKey === undefined) {
            break
          }
          cache.delete(oldestKey)
        }
        cache.set(key, { forecast, expiresAt: now().getTime() + cacheTtlMs })
        return forecast
      })
      .finally(() => {
        if (coalesceInFlight) {
          pending.delete(key)
        }
      })

    if (coalesceInFlight) {
      pending.set(key, request)
    }
    return request
  }
}

function assertValidLocation(location: WeatherLocation): void {
  if (!Number.isFinite(location.latitude) || !Number.isFinite(location.longitude)) {
    throw new WeatherUnavailableError('invalid-location')
  }

  if (location.latitude < -90 || location.latitude > 90 || location.longitude < -180 || location.longitude > 180) {
    throw new WeatherUnavailableError('invalid-location')
  }

  if (location.elevationMeters !== undefined && !Number.isFinite(location.elevationMeters)) {
    throw new WeatherUnavailableError('invalid-location')
  }
}

function locationKey(location: WeatherLocation): string {
  return [location.latitude, location.longitude, location.elevationMeters ?? 'default'].join(':')
}

async function fetchForecast(
  location: WeatherLocation,
  fetchImplementation: FetchImplementation,
  now: () => Date,
  timeoutMs: number,
): Promise<WeatherForecast> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    let response: Response
    try {
      response = await fetchImplementation(createForecastUrl(location), { signal: controller.signal })
    } catch {
      throw new WeatherUnavailableError('unavailable')
    }

    if (!response.ok) {
      throw new WeatherUnavailableError('unavailable')
    }

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      throw new WeatherUnavailableError('invalid-response')
    }

    return toForecast(parseOpenMeteoResponse(payload), now().toISOString())
  } catch (error) {
    if (error instanceof WeatherUnavailableError) {
      throw error
    }
    throw new WeatherUnavailableError(isAbortError(error) ? 'unavailable' : 'invalid-response')
  } finally {
    clearTimeout(timeout)
  }
}

function createForecastUrl(location: WeatherLocation): string {
  const url = new URL(OPEN_METEO_FORECAST_URL)
  url.searchParams.set('latitude', String(location.latitude))
  url.searchParams.set('longitude', String(location.longitude))
  url.searchParams.set('current', 'temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m')
  url.searchParams.set('daily', 'weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max,sunrise,sunset')
  url.searchParams.set('timezone', TIME_ZONE)
  url.searchParams.set('forecast_days', '3')
  url.searchParams.set('wind_speed_unit', 'ms')
  if (location.elevationMeters !== undefined) {
    url.searchParams.set('elevation', String(location.elevationMeters))
  }
  return url.toString()
}

function parseOpenMeteoResponse(value: unknown): OpenMeteoResponse {
  if (!isRecord(value) || !isFiniteNumber(value.latitude) || !isFiniteNumber(value.longitude) || !isRecord(value.current) || !isRecord(value.daily)) {
    throw new WeatherUnavailableError('invalid-response')
  }

  const current = value.current
  const daily = value.daily
  const requiredCurrent = ['time', 'temperature_2m', 'apparent_temperature', 'weather_code', 'wind_speed_10m', 'wind_gusts_10m']
  if (!isLocalDateTime(current.time) || requiredCurrent.slice(1).some((key) => !isFiniteNumber(current[key]))) {
    throw new WeatherUnavailableError('invalid-response')
  }

  const requiredDaily = ['time', 'weather_code', 'temperature_2m_min', 'temperature_2m_max']
  if (requiredDaily.some((key) => !Array.isArray(daily[key]))) {
    throw new WeatherUnavailableError('invalid-response')
  }

  const dates = daily.time
  const codes = daily.weather_code
  const minimums = daily.temperature_2m_min
  const maximums = daily.temperature_2m_max
  if (!isDateArray(dates) || !isFiniteNumberArray(codes) || !isFiniteNumberArray(minimums) || !isFiniteNumberArray(maximums)) {
    throw new WeatherUnavailableError('invalid-response')
  }

  if (dates.length === 0 || dates.length !== codes.length || dates.length !== minimums.length || dates.length !== maximums.length) {
    throw new WeatherUnavailableError('invalid-response')
  }

  const precipitation = optionalNumberArray(daily.precipitation_probability_max, dates.length)
  const sunrise = optionalLocalDateTimeArray(daily.sunrise, dates.length)
  const sunset = optionalLocalDateTimeArray(daily.sunset, dates.length)
  if (precipitation === null || sunrise === null || sunset === null) {
    throw new WeatherUnavailableError('invalid-response')
  }

  return {
    latitude: value.latitude,
    longitude: value.longitude,
    elevation: isFiniteNumber(value.elevation) ? value.elevation : undefined,
    current: {
      time: current.time,
      temperature_2m: current.temperature_2m as number,
      apparent_temperature: current.apparent_temperature as number,
      weather_code: current.weather_code as number,
      wind_speed_10m: current.wind_speed_10m as number,
      wind_gusts_10m: current.wind_gusts_10m as number,
    },
    daily: {
      time: dates,
      weather_code: codes,
      temperature_2m_min: minimums,
      temperature_2m_max: maximums,
      precipitation_probability_max: precipitation ?? undefined,
      sunrise: sunrise ?? undefined,
      sunset: sunset ?? undefined,
    },
  }
}

function toForecast(response: OpenMeteoResponse, fetchedAt: string): WeatherForecast {
  return {
    timeZone: TIME_ZONE,
    location: {
      latitude: response.latitude,
      longitude: response.longitude,
      elevationMeters: response.elevation,
    },
    current: {
      observedAt: response.current.time,
      temperatureC: response.current.temperature_2m,
      apparentTemperatureC: response.current.apparent_temperature,
      weatherCode: response.current.weather_code,
      windSpeedMps: response.current.wind_speed_10m,
      windGustMps: response.current.wind_gusts_10m,
    },
    days: response.daily.time.slice(0, 3).map((date, index) => ({
      date,
      weatherCode: response.daily.weather_code[index],
      temperatureMinC: response.daily.temperature_2m_min[index],
      temperatureMaxC: response.daily.temperature_2m_max[index],
      precipitationProbabilityMax: response.daily.precipitation_probability_max?.[index] ?? undefined,
      sunrise: response.daily.sunrise?.[index] ?? undefined,
      sunset: response.daily.sunset?.[index] ?? undefined,
    })),
    fetchedAt,
    attribution: {
      providerName: 'Open-Meteo',
      providerUrl: OPEN_METEO_URL,
      licenseUrl: CC_BY_4_LICENSE_URL,
    },
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isFiniteNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every(isFiniteNumber)
}

function isDateArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(isDate)
}

function optionalNumberArray(value: unknown, expectedLength: number): (number | null)[] | undefined | null {
  if (value === undefined) {
    return undefined
  }
  return Array.isArray(value) && value.length === expectedLength && value.every((entry) => entry === null || isFiniteNumber(entry))
    ? value as (number | null)[]
    : null
}

function optionalLocalDateTimeArray(value: unknown, expectedLength: number): (string | null)[] | undefined | null {
  if (value === undefined) {
    return undefined
  }
  return Array.isArray(value) && value.length === expectedLength && value.every((entry) => entry === null || isLocalDateTime(entry))
    ? value as (string | null)[]
    : null
}

function isDate(value: unknown): value is string {
  if (!isString(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function isLocalDateTime(value: unknown): value is string {
  if (!isString(value) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return false
  }

  const [date, time] = value.split('T')
  const [hour, minute] = time.split(':').map(Number)
  return isDate(date) && hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
