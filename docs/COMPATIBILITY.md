# Compatibility

The on/off functionality is tested with these versions:

| Component | Version | Tested behavior |
| --- | --- | --- |
| Node.js | 22, 24 and 26 | Build and automated tests |
| Homebridge | 1.11.4, 2.4.0 and 2.5.1 | Plugin loading and accessory behavior |
| UniFi Network Server | 10.6.101 | Login, site and AP discovery, state reads, and LED control |
| UniFi OS Server | 5.1.42 on ARM64, Network 10.6.101 | Login, discovery, LED read, and an unchanged-value LED write on a physical AP |

UniFi OS Server 5.1.42 with Network 10.6.106 also passed physical-AP discovery,
LED reads, and an unchanged-value LED write with the reliability patch in
1.5.1. The automated write check sends the current LED value, so it does
not toggle the light.

## Brightness-only support

U7 Pro (`U7PRO`) firmware 8.7.11.19419 was tested with UniFi OS Server 5.1.42
and Network 10.6.106. A brightness-only device update from 100% to 10% visibly
dimmed the LED; the original level was restored and verified. Green and white
colour requests were accepted and read back by the controller, but the LED
remained blue. Controller acceptance alone does not establish hardware support.

The plugin's brightness-only integration has offline HomeKit tests. An Apple
Home trial of this integration is still pending. The separate `enableBrightness`
setting is off by default and adds brightness for U7 Pro and APs with the RGB
ring flag. It does not infer support for U7 Pro Max or other models from a
similar name or a saved brightness field. Firmware changes may affect behavior.

## RGB prerelease scope

The RGB controls have automated HomeKit, request-routing, conversion, batching
and failure tests. A contributor reported working physical on/off, colour and
brightness on an E7 running firmware 8.8.16 with plugin 1.6.0-alpha.2. The test
used a UDM Pro Max with UniFi OS 6.0.19 and Network 11.1.61, Homebridge 2.6.0,
and Node.js 22.23.4. Changes took about five seconds on that setup.
[E7 hardware report](https://github.com/pizzalorddex/homebridge-unifi-ap-light/issues/7#issuecomment-7895003162)

RGB requires an explicit `enableRgb` opt-in and a supported AP capability.
The same local device update endpoint carries `led_override_color` and
`led_override_color_brightness`. Hardware acceptance includes physical colour
and brightness changes, not only a successful HTTP response or saved setting.

The E7 request captures and hardware reports in
[issue #7](https://github.com/pizzalorddex/homebridge-unifi-ap-light/issues/7)
provided the protocol evidence for this feature.

## UniFi API use

Some controllers omit the site-wide LED setting from their settings API. A U6
Lite on firmware 6.7.63 with Network 11.1.61 still showed **No Response** while
following the site setting on 1.6.0-alpha.3. Setting an explicit LED override
restored control and survived restarts.
[U6 Lite report](https://github.com/pizzalorddex/homebridge-unifi-ap-light/issues/7#issuecomment-7976003125)

For a self-hosted Network Server, the plugin reads APs from
`/api/s/{site}/stat/device` and updates `led_override` through
`/api/s/{site}/rest/device/{id}`.

On UniFi OS, the same Network endpoints are reached below
`/proxy/network/api`. Login uses `/api/auth/login` with the returned cookie and
CSRF token.

These are local UniFi endpoints and are not a documented public contract for
AP light control. Check compatibility again after a UniFi Network update.

## Compatibility reports

When reporting a problem, include the plugin, Homebridge, Node.js, UniFi
Network, and AP model versions. Remove controller addresses, device IDs,
usernames, tokens, cookies, and other identifying details from logs.
