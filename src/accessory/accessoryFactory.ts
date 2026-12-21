import { UniFiAP } from './platformAccessory.js'
import type { UnifiAPLight } from '../platform.js'
import type { PlatformAccessory } from 'homebridge'
import type { UnifiDevice } from '../models/unifiTypes.js'
import { PLATFORM_NAME, PLUGIN_NAME } from '../settings.js'
import { markAccessoryNotResponding } from '../utils/errorHandler.js'

const controls = new WeakMap<PlatformAccessory, UniFiAP>()

function configureControl(platform: UnifiAPLight, accessory: PlatformAccessory): void {
	const control = controls.get(accessory)
	if (control) {
		control.refresh()
	} else {
		controls.set(accessory, new UniFiAP(platform, accessory))
	}
}

export function stopAccessoryControls(platform: UnifiAPLight): void {
	for (const accessory of platform.accessories) {
		controls.get(accessory)?.shutdown()
	}
}

export function suspendAccessory(platform: UnifiAPLight, accessory: PlatformAccessory): void {
	controls.get(accessory)?.shutdown()
	controls.delete(accessory)
	const service = accessory.getService(platform.Service.Lightbulb)
	if (!service) {
		return
	}

	const unavailable = () => { throw new Error('Not Responding') }
	const { On, Hue, Saturation, Brightness } = platform.Characteristic
	service.getCharacteristic(On).onGet(unavailable).onSet(unavailable)
	for (const type of [Hue, Saturation, Brightness]) {
		if (service.testCharacteristic?.(type)) {
			service.getCharacteristic(type).onGet(unavailable).onSet(unavailable)
		}
	}
	markAccessoryNotResponding(platform, accessory)
}

export function createAndRegisterAccessory(platform: UnifiAPLight, accessPoint: UnifiDevice, uuid: string): PlatformAccessory {
	const accessory = new platform.api.platformAccessory(accessPoint.name, uuid)
	accessory.context.accessPoint = accessPoint
	platform.accessories.push(accessory)
	platform.log.info(`[Accessory] Added new accessory: ${accessPoint.name} (${accessPoint._id})`)
	configureControl(platform, accessory)
	try {
		platform.api.registerPlatformAccessories(PLUGIN_NAME, PLATFORM_NAME, [accessory])
	} catch (err) {
		platform.log.error(`[Accessory] Error during registerPlatformAccessories for ${accessPoint.name} (${accessPoint._id}): ${(err as Error).message}`)
	}
	return accessory
}

export function restoreAccessory(platform: UnifiAPLight, accessPoint: UnifiDevice, existingAccessory: PlatformAccessory): void {
	platform.log.info(`[Discovery] Matched device to cached accessory: ${existingAccessory.displayName} (${accessPoint._id})`)
	existingAccessory.context.accessPoint = accessPoint
	configureControl(platform, existingAccessory)
	platform.api.updatePlatformAccessories([existingAccessory])
}

export function removeAccessory(platform: UnifiAPLight, accessory: PlatformAccessory): void {
	controls.get(accessory)?.shutdown()
	controls.delete(accessory)
	const ap = accessory.context.accessPoint
	platform.log.info(`[Exclusion] Removing accessory from cache: ${accessory.displayName} (${ap?._id})`)
	try {
		platform.api.unregisterPlatformAccessories(PLUGIN_NAME, PLATFORM_NAME, [accessory])
	} catch (err) {
		platform.log.error(`[Exclusion] Error during unregisterPlatformAccessories for ${accessory.displayName} (${ap?._id}): ${(err as Error).message}`)
	}
	const idx = platform.accessories.findIndex(acc => acc.UUID === accessory.UUID)
	if (idx !== -1) {
		platform.accessories.splice(idx, 1)
	}
}
