type Options = {
	/** Serve the reading without loading again for this long, in milliseconds like the rest. */
	freshFor: number
	/** After a failure, wait this long before bothering the source again. */
	retryAfter: number
	/** While the source keeps failing, serve the last reading up to this age. */
	keepFor: number
	onError: (error: unknown) => void
	now?: () => number
}

/** A value and when it was loaded (epoch milliseconds), so the page can show its age. */
export type Reading<T> = { value: T; at: number }

/**
 * Keeps the last good value of a slow or unreliable source in memory, for every visitor.
 * Never rejects: when the source fails it returns the last reading, or null without a usable one.
 */
export const cached = <T>(
	load: () => Promise<T>,
	{ freshFor, retryAfter, keepFor, onError, now = Date.now }: Options
) => {
	let last: Reading<T> | null = null
	let loadAgainAt = Number.NEGATIVE_INFINITY
	let pending: Promise<void> | null = null

	const refresh = async () => {
		try {
			const value = await load()
			last = { value, at: now() }
			loadAgainAt = last.at + freshFor
		} catch (error) {
			loadAgainAt = now() + retryAfter
			onError(error)
		} finally {
			pending = null
		}
	}

	return async (): Promise<Reading<T> | null> => {
		if (now() >= loadAgainAt) {
			// Single flight: everyone arriving while a load runs awaits the same promise. Without it, each
			// expiry would send one request per waiting visitor (a cache stampede).
			pending ??= refresh()
			await pending
		}
		return last && now() - last.at < keepFor ? last : null
	}
}
