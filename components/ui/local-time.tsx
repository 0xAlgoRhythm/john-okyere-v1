"use client"

import { useEffect, useState } from "react"

const formatter = new Intl.DateTimeFormat("en-GB", {
	hour: "2-digit",
	minute: "2-digit",
	timeZone: "Africa/Accra",
})

/** Current time in Accra. Renders nothing on the server so markup never mismatches. */
export function LocalTime(): React.JSX.Element | null {
	const [now, setNow] = useState<string | null>(null)

	useEffect(() => {
		const tick = (): void => setNow(formatter.format(new Date()))
		tick()
		const id = window.setInterval(tick, 30_000)
		return () => window.clearInterval(id)
	}, [])

	if (!now) return null
	return <time className="tabular-nums">{now}</time>
}
