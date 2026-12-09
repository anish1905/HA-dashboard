# Configuration reference

Every page is a `custom:hallway-card` on a **panel** view. `mode` picks the page type. Leave it
out for a room page.

Wherever a list takes entities, you can write each one as a plain entity ID
(`- light.kitchen`) or as an object with more options
(`- { entity: light.kitchen, name: Worktop }`).

Contents:
[Shared options](#shared-options) ·
[Navigation](#navigation) ·
[Screensaver](#screensaver) ·
[Room page](#room-page) ·
[Whole house](#whole-house-mode-summary) ·
[Floor plans](#floor-plans) ·
[Lights](#lights-mode-lights) ·
[Energy](#energy-mode-energy) ·
[Security](#security-mode-security) ·
[Music](#music-mode-music) ·
[Parcels](#parcels--shopping-mode-packages) ·
[Doorbell](#doorbell) ·
[Event alerts](#event-alerts) ·
[Timers and announcements](#timers-and-announcements) ·
[Car](#car)

---

## Shared options

These work on every page.

| Option | Default | Description |
|---|---|---|
| `mode` | *(room)* | `summary`, `lights`, `energy`, `security`, `music`, `packages`, or leave it out for a room page |
| `title` | page name | Heading on the house-wide pages |
| `width` / `height` | `1280` / `800` | The size the layout is designed at. The card scales it to fit the screen, so match your tablet's aspect ratio |
| `style` | classic | `glass` (frosted, Material 3 based), `m3` (Material You) or leave it out |
| `dark_mode` | `auto` | `auto` follows `sun.sun`; `on`/`always` or `off`/`never` |
| `sun` | `sun.sun` | Sun entity used for day and night |
| `font` | `true` | Loads the Inter font from Google Fonts. Set `false` to use system fonts |
| `kiosk` | `true` | Hides HA's header and sidebar while the card is showing |
| `animations` | `true` | Set `false` to turn off the weather animations, for older tablets |
| `weather` | – | `weather.*` entity. **Required on room pages** |
| `calendars` | `[]` | `calendar.*` entities, or `{ entity, name, color }` |
| `calendar_days` | `7` | How many days ahead to show |
| `people` | `[]` | `person.*` entities, shown with home/away badges |

## Navigation

Put the **same** `pages` list on every card in the dashboard.

```yaml
nav: rail             # side rail with rooms, house-wide pages and tools
home_path: /tablet/home   # where to go back to after the screensaver or a timeout
pages:
  - { name: Hallway, path: /tablet/home,    icon: "mdi:door",   climate: climate.hallway }
  - { name: Kitchen, path: /tablet/kitchen, icon: "mdi:silverware-fork-knife", climate: climate.kitchen }
  - { name: Whole house, short: House, path: /tablet/house, icon: "mdi:home-group", group: house }
  - { name: Lights,  path: /tablet/lights,  icon: "mdi:lightbulb-group", group: house }
  - { name: Parcels, short: Shopping, path: /tablet/packages, icon: "mdi:package-variant", group: status }
```

| Page field | Description |
|---|---|
| `name`, `path`, `icon` | Label, dashboard path and icon |
| `short` | Shorter label for the rail |
| `climate` | Shows that room's temperature under its name |
| `group` | `rooms` (default, at the top), `house` (middle) or `status` (bottom) |

| Option | Default | Description |
|---|---|---|
| `nav` | – | `rail` for the side rail. Leave it out for no rail |
| `rail_width` | `112` | Rail width in px |
| `swipe` | `true` | Swipe left and right to move between pages |
| `links` | – | On the Whole house page, overrides where each tile goes, e.g. `{ security: /tablet/security }` |

## Screensaver

```yaml
screensaver:
  after: 180            # seconds with no touch (minimum 10)
  photos:               # one or more saved Google Photos album pages, see examples/automations/photo-album.yaml
    - /local/photoframe/album.html
  interval: 15          # seconds per photo
  weather: true         # current conditions under the clock (true = the card's weather entity, or name another)
  events: true          # "Coming up" strip of upcoming calendar events
  calendars: []         # optional: which calendars to use for events (defaults to the card's calendars)
  events_max: 3
  events_days: 7
  wake_entity: binary_sensor.tablet_camera_motion   # closes the screensaver when this turns on
  wake_delay: 2         # seconds
```

`screensaver: true` gives a plain clock screensaver with no photos.

| Option | Description |
|---|---|
| `photo_tile` | `true` shows the screensaver album as a rotating photo tile, on room pages (with `clock_style: minimal` or `ring`) and on the Whole house page. You can also give it a different album URL |
| `photo_interval` | Seconds per photo on the tile (default `12`) |
| `photo_places` | Optional. The `url_path` of a dashboard whose config has a `photo_places:` map, used to caption photos with a place name |

## Room page

```yaml
type: custom:hallway-card
weather: weather.home
room: kitchen
clock_style: minimal
calendars: [calendar.family]
temperature: { entity: sensor.kitchen_temperature, humidity: sensor.kitchen_humidity, climate: climate.kitchen, name: Kitchen }
lights: [light.kitchen, { entity: light.worktop, name: Worktop }]
camera: camera.garden
strip:
  - { entity: binary_sensor.back_door, name: Back door }
  - { entity: sensor.washer_status, name: Washer }
```

| Option | Default | Description |
|---|---|---|
| `room` | – | Room type for the icon and colour: `hallway`, `kitchen`, `bedroom`, `garage`, `living`, `lounge`, `office`, `bathroom`, `landing` |
| `room_name`, `room_icon`, `room_color` | from `room` | Override the label, icon or colour |
| `clock_style` | analogue | `minimal`, `ring` or `digital` |
| `calendar_in_clock` | `false` | Puts the agenda inside the clock tile, leaving room for the strip |
| `upnext` | `false` | Adds a full-width "up next" bar for the next event |
| `weather_style` | full | `summary` for a compact tile with a 4-day forecast |
| `weather_name` | entity name | Place name shown on the weather tile |
| `air_quality` | on with a Maps key | `false` hides the air quality line |
| `temperature` | – | Sensor entity, or `{ entity, humidity, climate, name }`. With `climate` you can set the heating from the tile |
| `room_temps` | `[]` | Other rooms' temperatures: `{ entity, climate, name }` |
| `lights` | `[]` | Light or switch entities: `{ entity, name }` |
| `strip` | `[]` | Status row (doors, windows, appliances, speakers): `{ entity, name, light }` |
| `camera` | – | Camera entity for the camera tile |
| `camera_name` | `Doorbell` | Label on the camera tile |
| `camera_refresh` | `15` | Seconds between snapshots |
| `camera_snapshot` | – | A different `camera.*` to take still images from (for battery cameras) |
| `camera_motion` | – | `binary_sensor.*` that grabs a fresh picture on motion |
| `camera_wake` | – | `event.*` entities (e.g. a ring) that grab a fresh picture |
| `camera_scrypted_id` | – | Scrypted device ID, for instant live video |
| `ha_cameras` | `[]` | Cameras to stream with HA's own player instead of Scrypted |
| `aircon` | – | Broadlink IR air con button: `{ name, remote, device, on_command, off_command, state, temperature }`. `state` is an `input_boolean` that remembers on/off. Hold the button to learn the codes |
| `car`, `energy` | – | Car tile (see [Car](#car)) and energy tile (same keys as the [Energy page](#energy-mode-energy)) |

## Whole house (`mode: summary`)

A greeting, a **Needs attention** list (alarm off while everyone's out, windows open with the heating on, lights left on, doors unlocked, appliances finished, parcels arriving, new devices…) and a tile for each area.

```yaml
mode: summary
greet_clock: true            # "Good morning  07:36 · Wednesday 9 December · all quiet"
photo_tile: true
alarm: alarm_control_panel.home
people: [person.alex, person.sam]
rooms:                       # climate entities, used for heating and the open-window checks
  - { entity: climate.living_room, name: Living room, window: binary_sensor.living_room_window }
motion:
  - { entity: binary_sensor.hall_motion, name: Hall }
summary_lights:
  - { entity: light.living_room, name: Living room }
  - { entity: light.driveway, name: Driveway, outdoor: true }
appliances:
  - { name: Washer, state: sensor.washer_machine_state, job: sensor.washer_job_state, progress: sensor.washer_progress, done: sensor.washer_completion_time }
speakers: [media_player.kitchen, media_player.living_room]
parcels: todo.delivery_emails
outdoor: sensor.outdoor_temperature
```

| Option | Default | Description |
|---|---|---|
| `greet_clock` | `false` | Shows the time and date after the greeting instead of how many people are home |
| `late_hour` | `23` | After this hour, it reminds you to arm the alarm and turn lights off |
| `ring_hours` | `3` | How long a doorbell ring stays in the list |
| `appliance_hours` | `4` | How long "Washer finished" stays |
| `doorbell_events` | `[]` | `event.*` entities for doorbell rings |
| `doorbell_capture`, `doorbell_frames` | – | Image path pattern (e.g. `/local/doorbell/ring_{n}.jpg`) and frame count for the "who rang" filmstrip |
| `new_devices` | `true` | Lists devices added in the last `new_device_hours` (48) hours. `new_device_ignore` takes a list of integrations or names to skip, and `new_device_max` caps the list |
| `rail_alarm` | `true` | Shows the alarm state at the bottom of the rail |
| `cameras`, `car`, `energy`, `weather`, `calendars` | – | Same as the other pages |

## Floor plans

The Whole house page can switch between the summary and interactive floor plans (**Overview / Downstairs / Upstairs**).

```yaml
floorplans:
  - name: Downstairs
    rotate: -20        # 2D view rotation, degrees
    tilt: 0.5          # 2D view perspective
    rooms:
      - { name: Kitchen, poly: [[0,0],[400,0],[400,300],[0,300]], at: [200,150], climate: climate.kitchen }
      - { name: Garden, poly: [[0,320],[400,320],[400,600],[0,600]], at: [200,460], outdoor: true }
    devices:
      - { entity: light.kitchen, x: 120, y: 90, icon: "mdi:ceiling-light", glow: true }
```

`poly` is the room outline in plan units. `at` is where the room label goes. `outdoor: true` draws a garden or patio with no walls. Tap a device to switch it.

**3D view (optional):** add `card3d:` to a floor to show it with the
[Home Assistant 3D Floorplan](https://github.com/Hollako/Home-Assistant-3D-Floorplan) card instead
(install that card first). The options under `card3d` are passed straight to it (`model`, `markers`,
`brightness_zones`, `default_view`…). Hallway Card adds two of its own: `label_map` `[scale, offsetX, offsetY]`, which maps your 2D room
`at` points into the 3D scene for live room labels, and `label_height`.

## Lights (`mode: lights`)

```yaml
mode: lights
floors:
  - name: Downstairs
    columns: 2                     # relative width of this floor's column
    light: light.downstairs        # optional light group for an "All on/off" button
    lights: [light.living_room, light.kitchen, { entity: light.hall, name: Hall }]
  - name: Outside
    lights: [light.driveway]
```

Tap to switch, slide across a dimmable light to set brightness, hold for more. A floor with a `light:` group gets an "All on/off" button.

## Energy (`mode: energy`)

Built for [Octopus Energy](https://github.com/BottlecapDave/HomeAssistant-OctopusEnergy). It finds the entities from your meter IDs.

```yaml
mode: energy
energy:
  electricity: <mpan>_<serial>   # the part between octopus_energy_electricity_ and _current_rate in your entity IDs
  gas: <mprn>_<serial>
  dispatching: binary_sensor.octopus_energy_<account>_intelligent_dispatching   # optional
  charger: { name: EV charger, power: sensor.charger_power, status: sensor.charger_status }
rooms:
  - { entity: climate.living_room, name: Living room, floor: Downstairs }
activity: [light.living_room, binary_sensor.back_door]
boost_temp: 21
boost_minutes: 60
```

| Option | Default | Description |
|---|---|---|
| `rooms` | `[]` | Climate entities with `name` and `floor`, with + / − and Boost buttons |
| `boost_temp` / `boost_minutes` / `boost_max` | `21` / `60` / `25` | Boost settings |
| `activity` | `[]` | Entities to list in "Activity" |
| `activity_only` | – | `heating` shows only heating activity |
| `activity_hours` | `24` | How far back the activity list goes |
| `outdoor` | `sensor.home_outdoor_temperature` | Outside temperature |

## Security (`mode: security`)

```yaml
mode: security
alarm: alarm_control_panel.home
cameras:
  - { entity: camera.front_door, name: Front door, motion: binary_sensor.front_door_motion, snapshot: camera.front_door_snapshot }
  - camera.garden
doorbell_events: [event.front_door_ding]
motion_switches: [switch.front_door_motion_detection]
wall_refresh: 3
```

| Option | Description |
|---|---|
| `alarm` | `alarm_control_panel.*`, or `{ entity, name }`. For a Scrypted-bridged alarm with no HA entity, use `{ name, scrypted_webhook }`, and **keep the webhook ID private** |
| `cameras` | `{ entity, name, motion, snapshot, wake, scrypted_id }` |
| `motion_switches` | Switches that turn motion alerts on and off |
| `wall_refresh` | Seconds between stills on the full-screen camera wall (default `3`) |

## Music (`mode: music`)

```yaml
mode: music
speakers:
  - { entity: media_player.living_room, name: Living Room }
  - { entity: media_player.kitchen, name: Kitchen, mass: media_player.kitchen_mass }
no_default: true
speakers_fit: true
```

| Option | Default | Description |
|---|---|---|
| `speakers` | `[]` | Sonos `media_player` entities. `mass` is the matching Music Assistant player, for playlists and search |
| `lead` | first speaker | Speaker to control when nothing is playing |
| `no_default` | `false` | Start with no speaker selected, so you choose each time |
| `speakers_fit` | `false` | Shrinks the speaker rows to fit without scrolling |
| `mass_entry` | auto | Music Assistant config entry ID, if you run more than one |

Favourites come from **Sonos Favourites**. Playlists and search need Music Assistant.

## Parcels & shopping (`mode: packages`)

```yaml
mode: packages
source: todo.delivery_emails    # filled by the IMAP automation in examples/automations/delivery-emails.yaml
shopping: todo.shopping_list
```

Delivery emails are grouped into parcels and shown as ordered, dispatched, out for delivery or
delivered. Common UK and US couriers and retailers are recognised by name.

## Doorbell

When the doorbell rings, a full-screen pop-up opens on every page.

```yaml
doorbell:
  trigger: input_button.doorbell_ring    # or binary_sensor/event. `triggers:` takes a list
  camera: camera.front_door
  live_camera: camera.front_door_live    # optional, for HA's own player
  scrypted_id: 12                        # optional, for instant Scrypted video
  name: Front door
  duration: 30                           # seconds the pop-up stays open
  speaker: media_player.hallway          # enables quick spoken replies
  tts: tts.google_translate_en_com
  replies: ["We'll be right there", "Please leave it at the door"]
  actions:
    - { name: Porch light, entity: switch.porch_light, icon: "mdi:outdoor-lamp" }
    - { name: Garden, camera: camera.garden }
```

## Event alerts

A full-screen reminder before calendar events. For events with a location, it shows live drive
time and a map (needs a Google Maps Platform key with the Routes and Places APIs).

```yaml
event_alerts:
  maps_key_entity: input_text.google_maps_api_key   # keep the key in a helper, not in the YAML
  lead_minutes: 15        # alert this long before you need to leave
  buffer_minutes: 10
  seconds: 30             # how long the alert stays up
  travel_mode: DRIVE      # DRIVE, WALK, BICYCLE, TRANSIT
  calendars:
    - { entity: calendar.family }
    - { entity: calendar.football, name: Football, travel: false, label: Kick-off soon, icon: "mdi:soccer" }
    - { entity: calendar.bins, all_day: "20:00", days_before: 1, title: Put the bins out, travel: false }
```

`all_day` + `days_before` turn all-day events into a reminder at a set time, such as bin day.

## Timers and announcements

These add **Timer** and **Announce** to the rail.

```yaml
timers: [timer.kitchen_1, timer.kitchen_2]     # create these timer helpers first
announce:
  tts: tts.google_translate_en_com
  volume: 0.4
  speakers:
    - { entity: media_player.kitchen, name: Kitchen }
  presets: ["Dinner's ready!", "Time to leave"]
```

## Car

The car tile and pop-up are built for the Tesla integrations. Set `prefix` to your car's entity
prefix (the `my_car` in `sensor.my_car_battery_level`) and everything else is found for you. You
can also map any sensor yourself.

```yaml
car:
  name: Car
  prefix: my_car
  model: Model Y          # shown next to the name
  image: /local/car.png   # optional photo of your car
  color: "#1b1c1f"
  units: mi               # mi or km
  # or map entities yourself:
  battery: sensor.my_car_battery_level
  range: sensor.my_car_battery_range
  charging: sensor.my_car_charging
  lock: lock.my_car_lock
  climate: climate.my_car_climate
  inside: sensor.my_car_inside_temperature
  outside: sensor.my_car_outside_temperature
```
