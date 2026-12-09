# Home Assistant Family Dashboard

A full-screen Home Assistant dashboard for wall tablets: iPads, Fire tablets, old phones or a TV.
It's a single Lovelace card. Put one card on each panel view, pick a page type for each, and you
get a connected, swipeable home screen with a side rail to move between rooms and pages.

It's designed to be read from across the room and used with one tap. It has big type, live
weather, a calendar, the doorbell and cameras, a photo frame screensaver, and a "needs attention"
summary of the whole house.

## Why I built this

Our home had filled up with smart devices from different brands: lights, heating, speakers,
cameras, a doorbell, an alarm, the car and the energy meter. Each one came with its own app, and
none of them talked to each other. The first problem was getting them all onto one platform
where they could work together and I could manage them easily. Home Assistant solved that.

That created a second problem. Home Assistant is great for the person who sets it up, but my
family didn't want menus, entity names or a dozen apps. They wanted to glance at a screen on the
wall and see what's going on, then tap once to turn the lights off, check who's at the door, play
music in the kitchen or see when a parcel is arriving. Hallway Card is that screen: a simple,
friendly front end on top of the whole smart home that anyone in the house can use.

![Room page](docs/images/room.jpg)

| | |
|---|---|
| ![Whole house](docs/images/house.jpg) **House** summary | ![Dark mode](docs/images/room-dark.jpg) **Room** in dark mode |
| ![Kitchen](docs/images/kitchen.jpg) **Kitchen** with camera tile | ![Lights](docs/images/lights.jpg) **Lights** by floor |
| ![Energy](docs/images/energy.jpg) **Energy** and heating | ![Security](docs/images/security.jpg) **Security** and cameras |
| ![Music](docs/images/music.jpg) **Music** (Sonos) | ![Parcels](docs/images/parcels.jpg) **Shopping** and parcels |
| ![Screensaver](docs/images/screensaver.jpg) **Photo screensaver** with weather and events | |

<sub>All screenshots use made-up data from the [demo](demo/), which runs the card in a plain browser without Home Assistant:
`python3 -m http.server` in the repo folder, then open `http://localhost:8000/demo/?page=house` (pages: `room`, `kitchen`, `house`,
`lights`, `energy`, `security`, `music`, `packages`; add `&dark=1` for dark mode or `&ss=1` for the screensaver).</sub>

## What's in it

| Page (`mode`) | What it shows |
|---|---|
| **Room** (default) | Clock, date and weather, calendar or "up next", room temperature, lights, a camera or photo tile, a status strip (doors, windows, appliances), people, car and energy |
| **Whole house** (`summary`) | Greeting with the time, a **Needs attention** list with one-tap fixes, and tiles for security, lights, heating, energy, people, car, parcels, appliances and music. Optional 2D/3D floor plans and a photo tile |
| **Lights** (`lights`) | Every light, grouped by floor. Tap to switch, slide to dim, hold for more |
| **Energy** (`energy`) | Live usage, today's cost (Octopus Energy), per-room heating with boost, EV charger and recent activity |
| **Security** (`security`) | Every camera with motion badges, the alarm, recent events and a full-screen camera wall |
| **Music** (`music`) | Sonos speakers and groups, Sonos favourites, and Music Assistant playlists and search |
| **Parcels & shopping** (`packages`) | Deliveries parsed from your email, plus a shopping list |

These work on every page:

- **Screensaver photo frame.** Uses a shared Google Photos album and shows the clock, the weather and your next calendar events. It wakes on motion, for example from a tablet's camera.
- **Doorbell pop-up.** Live video, quick spoken replies and buttons such as "turn on the porch light".
- **Event alerts.** A full-screen reminder before calendar events, with live travel time (needs a Google Maps key).
- **Timers and announcements.** Kitchen timers, and text-to-speech to any speaker.
- **Light and dark.** Switches automatically at sunset. Three styles: classic, Material 3 (`m3`) and frosted `glass`.
- **Kiosk mode.** Hides HA's header and sidebar while the card is on screen.

Everything is optional. A page only shows the parts you configure.

## Requirements

- Home Assistant 2024.12 or newer.
- A **panel** view for each page (`type: panel`). The card fills the screen and scales itself to fit.
- Integrations, only for the pages that use them:

| Feature | Uses |
|---|---|
| Weather, calendar, people, lights, climate | Any HA integration that provides `weather.*`, `calendar.*`, `person.*`, `light.*`, `climate.*` |
| Energy page | [Octopus Energy](https://github.com/BottlecapDave/HomeAssistant-OctopusEnergy) (UK) |
| Music page | [Sonos](https://www.home-assistant.io/integrations/sonos/), with [Music Assistant](https://music-assistant.io/) for playlists and search |
| Car tile | A Tesla integration (Tesla Fleet or Teslemetry), or any sensors you map yourself |
| Doorbell and cameras | Any `camera.*`. [Scrypted](https://www.scrypted.app/) gives the fastest live video |
| Parcels | [IMAP](https://www.home-assistant.io/integrations/imap/) plus a local to-do list (see [the example](examples/automations/delivery-emails.yaml)) |
| Photo frame | The [Downloader](https://www.home-assistant.io/integrations/downloader/) integration, to save a shared Google Photos album (see [the example](examples/automations/photo-album.yaml)) |
| Travel times, air quality | A Google Maps Platform API key, stored in an `input_text` helper (optional) |

## Install

### HACS (recommended)

1. In HACS, open the menu ⋮ → **Custom repositories**.
2. Add `https://github.com/anish1905/HA-dashboard` with the type **Dashboard**.
3. Install **Hallway Card**, then reload your browser.

### Manual

1. Download [`dist/hallway-card.js`](dist/hallway-card.js) and copy it to `/config/www/hallway-card.js`.
2. Go to **Settings → Dashboards → ⋮ → Resources → Add resource**:
   - URL: `/local/hallway-card.js`
   - Type: **JavaScript module**
3. Reload your browser.

## Quick start

Create a new dashboard, open the raw configuration editor and paste this. Then change the entity IDs to your own.

```yaml
views:
  - title: Hallway
    path: home
    type: panel
    cards:
      - type: custom:hallway-card
        weather: weather.home
        calendars:
          - calendar.family
        lights:
          - light.hallway
          - light.porch
        temperature: sensor.hallway_temperature
        people:
          - person.alex
          - person.sam
```

That gives you one page. To build a full multi-page tablet dashboard, with a side rail, a
whole-house summary, lights, energy, security, music and parcels, start from
**[`examples/dashboard.yaml`](examples/dashboard.yaml)**.

## Matching it to your home

Every option is listed in **[docs/configuration.md](docs/configuration.md)**. The main ones:

- **`pages` + `nav: rail`.** Put the same list of pages on every card to get the side rail and swipe navigation. Give each room page a `climate` entity to show its temperature in the rail.
- **`room`.** Picks the room's icon and colour (`kitchen`, `bedroom`, `garage`, `living`, `office`, `bathroom`…). You can also set them yourself with `room_icon` and `room_color`.
- **`style`.** `glass` (frosted, the most polished), `m3` (Material You) or leave it out for classic.
- **`clock_style`.** `minimal`, `ring` or `digital`.
- **`width` / `height`.** The size the layout is designed at. It's scaled to fit any screen, so match your tablet's aspect ratio. For example, `1365 × 910` suits an iPad Air or Pro 11″, and `1280 × 800` suits most 10″ Android tablets.
- **`screensaver`.** `after` (seconds idle), `photos`, `weather: true`, `events: true`, and `wake_entity` to close it on motion.

A good way to start is one page at a time. Get the Room page looking right, copy the card for each
room, then add the house-wide pages.

## Privacy and security

- The card runs in your browser and talks only to your Home Assistant. It doesn't call home and has no analytics.
- It contacts outside services only when you configure the feature that needs them:
  - **Google Fonts.** Loads the Inter or Roboto Flex font. Turn it off with `font: false`.
  - **Google Maps Platform.** Travel times, place details and air quality. Only used when you give it an API key.
- **Never paste API keys into the card's YAML.** Dashboard configuration can be read by every user of your HA. Put the key in an `input_text` helper and point `maps_key_entity` at it.
- **Treat webhook IDs as secrets**, for example the Scrypted alarm webhook. If you share your dashboard YAML, strip them out first, along with meter numbers, photo album links and people's names.

## Tablet tips

- On an iPad, use the HA Companion app or Safari "Add to Home Screen" with Guided Access. On Android, [Fully Kiosk Browser](https://www.fully-kiosk.com/) works well.
- To wake the screensaver when someone walks up, expose the tablet camera's motion sensor (the Companion app or Fully Kiosk can do this) and set `screensaver.wake_entity`.
- `kiosk: true` is the default and hides HA's chrome. Set `kiosk: false` while you're setting things up.

## Contributing

Issues and pull requests are welcome. The card is a single dependency-free file in
`dist/hallway-card.js`, so there's no build step. Please describe which integrations your change
was tested with.

## Licence

[MIT](LICENSE)
