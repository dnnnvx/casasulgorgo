import { inlineIfFast } from '#lib/server/cached.ts'
import { getWeather } from '#lib/server/weather.ts'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async () => ({ weather: await inlineIfFast(getWeather()) })
