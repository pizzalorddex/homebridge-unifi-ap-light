import type { PlatformConfig } from 'homebridge'

export interface UnifiSite {
	name: string
	desc: string
}

export interface UnifiLedSettings {
	enabled?: boolean
}

export class UnifiDeviceInventoryError extends Error {}

export interface UnifiDevice {
	adopted?: boolean
	_id: string
	mac: string
	site: string
	type: string
	model: string
	name: string
	serial: string
	version: string
	hw_caps?: number
	led_override?: string
	led_override_color?: string
	led_override_color_brightness?: number | string
	ledSettings?: UnifiLedSettings
	last_seen?: number
	uptime?: number
	state?: number
}

export interface UnifiApiResponse<T> {
	meta?: { rc: string; msg?: string }
	data: T[]
}

export interface UnifiAPLightConfig extends PlatformConfig {
	host: string
	username: string
	password: string
	sites?: string[]
	includeIds?: string[]
	excludeIds?: string[]
	refreshIntervalMinutes?: number
	enableRgb?: boolean
	enableBrightness?: boolean
	verifySsl?: boolean
	caFile?: string
}

export class UnifiApiError extends Error {
	constructor(message: string, public cause?: unknown) {
		super(message)
		this.name = 'UnifiApiError'
	}
}

export class UnifiAuthError extends Error {
	constructor(message: string, public cause?: unknown) {
		super(message)
		this.name = 'UnifiAuthError'
	}
}

export class UnifiSiteLedUnavailableError extends UnifiApiError {
	constructor() {
		super('Site LED setting is unavailable.')
	}
}

export class UnifiConfigError extends Error {
	constructor(message: string, public cause?: unknown) {
		super(message)
		this.name = 'UnifiConfigError'
	}
}

export class UnifiNetworkError extends Error {
	constructor(message: string, public cause?: unknown) {
		super(message)
		this.name = 'UnifiNetworkError'
	}
}
