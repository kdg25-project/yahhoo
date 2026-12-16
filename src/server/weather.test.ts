import assert from 'node:assert/strict'
import test from 'node:test'

import { createWeatherService, WeatherUnavailableError } from './weather.js'

const samplePayload = {
  latitude: 36.3418,
  longitude: 138.7274,
  elevation: 2568,
  current: {
    time: '2026-12-09T12:00',
    temperature_2m: -2.5,
    apparent_temperature: -7.1,
    weather_code: 3,
    wind_speed_10m: 6.2,
    wind_gusts_10m: 10.1,
  },
  daily: {
    time: ['2026-12-09', '2026-12-10', '2026-12-11'],
    weather_code: [3, 61, 1],
    temperature_2m_min: [-5, -7, -4],
    temperature_2m_max: [1, 0, 3],
    precipitation_probability_max: [10, 70, 20],
    sunrise: ['2026-12-09T06:45', '2026-12-10T06:46', '2026-12-11T06:47'],
    sunset: ['2026-12-09T16:32', '2026-12-10T16:32', '2026-12-11T16:33'],
  },
}

test('requests and normalizes the Open-Meteo forecast with supplied elevation', async () => {
  let requestedUrl = ''
  const getForecast = createWeatherService({
    fetch: async (input) => {
      requestedUrl = String(input)
      return Response.json(samplePayload)
    },
    now: () => new Date('2026-12-09T03:00:00.000Z'),
  })

  const weather = await getForecast({ latitude: 36.3418, longitude: 138.7274, elevationMeters: 2568 })
  const url = new URL(requestedUrl)

  assert.equal(url.origin, 'https://api.open-meteo.com')
  assert.equal(url.searchParams.get('timezone'), 'Asia/Tokyo')
  assert.equal(url.searchParams.get('wind_speed_unit'), 'ms')
  assert.equal(url.searchParams.get('forecast_days'), '3')
  assert.equal(url.searchParams.get('elevation'), '2568')
  assert.deepEqual(weather.current, {
    observedAt: '2026-12-09T12:00',
    temperatureC: -2.5,
    apparentTemperatureC: -7.1,
    weatherCode: 3,
    windSpeedMps: 6.2,
    windGustMps: 10.1,
  })
  assert.equal(weather.days.length, 3)
  assert.equal(weather.attribution.providerName, 'Open-Meteo')
  assert.equal(weather.timeZone, 'Asia/Tokyo')
  assert.equal(weather.fetchedAt, '2026-12-09T03:00:00.000Z')
})

test('coalesces in-flight requests and caches successful forecasts', async () => {
  let calls = 0
  let resolveResponse: ((response: Response) => void) | undefined
  const getForecast = createWeatherService({
    fetch: async () => {
      calls += 1
      return new Promise<Response>((resolve) => {
        resolveResponse = resolve
      })
    },
  })
  const location = { latitude: 36.3418, longitude: 138.7274 }
  const first = getForecast(location)
  const second = getForecast(location)

  assert.equal(calls, 1)
  resolveResponse?.(Response.json(samplePayload))
  const [firstResult, secondResult] = await Promise.all([first, second])
  assert.equal(firstResult, secondResult)
  await getForecast(location)
  assert.equal(calls, 1)
})

test('does not share pending requests when request coalescing is disabled, while retaining successful forecasts', async () => {
  let calls = 0
  let rejectFirstRequest: ((reason?: unknown) => void) | undefined
  const getForecast = createWeatherService({
    coalesceInFlight: false,
    fetch: async () => {
      calls += 1
      if (calls === 1) {
        return new Promise<Response>((_resolve, reject) => {
          rejectFirstRequest = reject
        })
      }
      return Response.json(samplePayload)
    },
  })
  const location = { latitude: 42.987698, longitude: 141.21841, elevationMeters: 531 }

  const abandonedRequest = getForecast(location)
  const followingForecast = await getForecast(location)

  assert.equal(calls, 2)
  rejectFirstRequest?.(new Error('request ended'))
  await assert.rejects(
    abandonedRequest,
    (error: unknown) => error instanceof WeatherUnavailableError && error.reason === 'unavailable',
  )

  assert.equal(await getForecast(location), followingForecast)
  assert.equal(calls, 2)
})

test('returns safe typed failures for invalid locations and malformed provider responses', async () => {
  const getForecast = createWeatherService({ fetch: async () => Response.json({}) })

  await assert.rejects(
    getForecast({ latitude: 91, longitude: 138 }),
    (error: unknown) => error instanceof WeatherUnavailableError && error.reason === 'invalid-location',
  )
  await assert.rejects(
    getForecast({ latitude: 36, longitude: 138 }),
    (error: unknown) => error instanceof WeatherUnavailableError && error.reason === 'invalid-response',
  )
})

test('returns an unavailable error for provider failures', async () => {
  const getForecast = createWeatherService({ fetch: async () => new Response('', { status: 503 }) })

  await assert.rejects(
    getForecast({ latitude: 36, longitude: 138 }),
    (error: unknown) => error instanceof WeatherUnavailableError && error.reason === 'unavailable',
  )
})

test('rejects malformed provider dates and keeps the forecast cache bounded', async () => {
  const malformed = structuredClone(samplePayload)
  malformed.daily.time[0] = '2026-02-30'
  const invalidForecast = createWeatherService({ fetch: async () => Response.json(malformed) })

  await assert.rejects(
    invalidForecast({ latitude: 36, longitude: 138 }),
    (error: unknown) => error instanceof WeatherUnavailableError && error.reason === 'invalid-response',
  )

  let calls = 0
  const getForecast = createWeatherService({
    fetch: async () => {
      calls += 1
      return Response.json(samplePayload)
    },
  })
  await getForecast({ latitude: 1, longitude: 0 })
  for (let longitude = -180; longitude <= 75; longitude += 1) {
    await getForecast({ latitude: 0, longitude })
  }
  await getForecast({ latitude: 1, longitude: 0 })
  assert.equal(calls, 258)
})
