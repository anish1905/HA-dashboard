// A pretend Home Assistant for the demo page: invented people, rooms and devices.
// It answers the calls Hallway Card makes, so the card can run outside HA.

const NOW = (() => { const d = new Date(); d.setHours(10, 24, 0, 0); return d; })();
const shift = NOW.getTime() - Date.now();
const RealDate = Date;
// Freeze the clock at 10:24 today so every screenshot reads the same.
globalThis.Date = class extends RealDate {
  constructor(...a) { if (a.length) { super(...a); } else { super(RealDate.now() + shift); } }
  static now() { return RealDate.now() + shift; }
};

const iso = (d) => new RealDate(d).toISOString();
const at = (days, h, m = 0) => { const d = new RealDate(NOW); d.setDate(d.getDate() + days); d.setHours(h, m, 0, 0); return d; };
const day = (days) => { const d = new RealDate(NOW); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };
const ago = (min) => iso(NOW.getTime() - min * 60000);

export function makeStates({ dark = false } = {}) {
  const s = {};
  const add = (id, state, attributes = {}, changed = 90) => {
    s[id] = { entity_id: id, state: String(state), attributes, last_changed: ago(changed), last_updated: ago(Math.min(changed, 5)) };
  };
  add("sun.sun", dark ? "below_horizon" : "above_horizon", { friendly_name: "Sun" });
  add("zone.home", "4", { friendly_name: "Home", latitude: 51.5, longitude: -0.12 });
  add("weather.home", "partlycloudy", { friendly_name: "Home", temperature: 14, apparent_temperature: 12, humidity: 68, wind_speed: 14, temperature_unit: "°C", wind_speed_unit: "km/h", precipitation_unit: "mm" });
  const people = [["alex", "Alex", "home"], ["sam", "Sam", "home"], ["jamie", "Jamie", "not_home"], ["riley", "Riley", "home"]];
  people.forEach(([k, n, st]) => add(`person.${k}`, st, { friendly_name: n }));
  const lights = { hallway: ["Hallway", "on", 180], porch: ["Porch", "off"], living_room: ["Living room", "on", 140], kitchen: ["Kitchen", "on", 255], worktop: ["Worktop", "on", 200], dining: ["Dining", "off"], bedroom: ["Bedroom", "off"], bedside: ["Bedside", "off"], landing: ["Landing", "off"], office: ["Office", "on", 120], driveway: ["Driveway", "off"], garden: ["Garden", "off"] };
  Object.entries(lights).forEach(([k, [n, st, b]]) => add(`light.${k}`, st, Object.assign({ friendly_name: n, supported_color_modes: ["brightness"], color_mode: "brightness" }, b ? { brightness: b } : {})));
  const rooms = { hallway: ["Hallway", 20.5, 20, "idle"], living_room: ["Living room", 21.0, 21, "heating"], kitchen: ["Kitchen", 21.8, 20, "idle"], bedroom: ["Bedroom", 19.2, 18, "idle"], office: ["Office", 20.1, 20, "idle"], kids_room: ["Kids' room", 19.6, 19, "idle"] };
  Object.entries(rooms).forEach(([k, [n, cur, tgt, act]]) => {
    add(`climate.${k}`, "heat", { friendly_name: n, current_temperature: cur, temperature: tgt, hvac_action: act, hvac_modes: ["heat", "off"], min_temp: 5, max_temp: 25, target_temp_step: 0.5 });
    add(`sensor.${k}_temperature`, cur, { friendly_name: `${n} temperature`, unit_of_measurement: "°C", device_class: "temperature" });
    add(`sensor.${k}_humidity`, 48 + Math.round(cur), { friendly_name: `${n} humidity`, unit_of_measurement: "%", device_class: "humidity" });
  });
  add("sensor.outdoor_temperature", 13.6, { friendly_name: "Outside", unit_of_measurement: "°C" });
  add("binary_sensor.front_door", "off", { friendly_name: "Front door", device_class: "door" });
  add("binary_sensor.back_door", "off", { friendly_name: "Back door", device_class: "door" });
  add("binary_sensor.living_room_window", "on", { friendly_name: "Living room window", device_class: "window" }, 25);
  add("lock.front_door", "locked", { friendly_name: "Front door lock" });
  add("binary_sensor.hall_motion", "off", { friendly_name: "Hall motion", device_class: "motion" });
  add("binary_sensor.garden_motion", "on", { friendly_name: "Garden motion", device_class: "motion" }, 3);
  add("binary_sensor.front_door_motion", "off", { friendly_name: "Front door motion", device_class: "motion" });
  add("binary_sensor.front_door_ding", "off", { friendly_name: "Doorbell" });
  add("alarm_control_panel.home", "disarmed", { friendly_name: "Alarm", code_format: null, supported_features: 63 });
  add("sensor.washer_status", "Running", { friendly_name: "Washer" });
  add("sensor.washer_machine_state", "run", { friendly_name: "Washer" });
  add("sensor.washer_job_state", "rinse", { friendly_name: "Washer job" });
  add("sensor.washer_progress", 72, { friendly_name: "Washer progress", unit_of_measurement: "%" });
  add("sensor.washer_completion_time", iso(NOW.getTime() + 22 * 60000), { friendly_name: "Washer done", device_class: "timestamp" });
  add("sensor.dishwasher_status", "Clean", { friendly_name: "Dishwasher" });
  const cams = { front_door: "cam-front.svg", garden: "cam-garden.svg", driveway: "cam-drive.svg" };
  Object.entries(cams).forEach(([k, f]) => add(`camera.${k}`, "idle", { friendly_name: k.replace("_", " "), entity_picture: `img/${f}` }));
  // Speakers
  add("media_player.living_room", "playing", { friendly_name: "Living room", media_title: "Golden Hour", media_artist: "The Daylights", media_album_name: "Summer Tapes", entity_picture: "img/art-1.svg", volume_level: 0.32, is_volume_muted: false, group_members: ["media_player.living_room", "media_player.kitchen"], media_content_type: "music", supported_features: 4127295 });
  add("media_player.kitchen", "playing", { friendly_name: "Kitchen", media_title: "Golden Hour", media_artist: "The Daylights", entity_picture: "img/art-1.svg", volume_level: 0.24, is_volume_muted: false, group_members: ["media_player.living_room", "media_player.kitchen"], media_content_type: "music", supported_features: 4127295 });
  add("media_player.bedroom", "paused", { friendly_name: "Bedroom", media_title: "Slow Mornings", media_artist: "Low Tide", entity_picture: "img/art-2.svg", volume_level: 0.15, group_members: ["media_player.bedroom"], supported_features: 4127295 });
  add("media_player.office", "idle", { friendly_name: "Office", volume_level: 0.2, group_members: ["media_player.office"], supported_features: 4127295 });
  add("media_player.hallway", "idle", { friendly_name: "Hallway speaker", volume_level: 0.3, supported_features: 4127295 });
  // Car (Tesla-style entity names under the prefix "demo_car")
  add("sensor.demo_car_battery_level", 78, { friendly_name: "Battery", unit_of_measurement: "%" });
  add("sensor.demo_car_battery_range", 231, { friendly_name: "Range", unit_of_measurement: "mi" });
  add("sensor.demo_car_charging", "disconnected", { friendly_name: "Charging" });
  add("sensor.demo_car_inside_temperature", 16, { friendly_name: "Inside", unit_of_measurement: "°C" });
  add("sensor.demo_car_outside_temperature", 13, { friendly_name: "Outside", unit_of_measurement: "°C" });
  add("lock.demo_car_lock", "locked", { friendly_name: "Car lock" });
  add("climate.demo_car_climate", "off", { friendly_name: "Car climate", current_temperature: 16 });
  // Energy (Octopus Energy-style entity names for meter "demo")
  const e = "octopus_energy_electricity_demo"; const g = "octopus_energy_gas_demo";
  add(`sensor.${e}_current_rate`, 0.2462, { friendly_name: "Electricity rate", unit_of_measurement: "GBP/kWh", tariff: "E-1R-INTELLI-VAR-24-10-29-C" });
  add(`sensor.${e}_next_rate`, 0.07, { friendly_name: "Next rate", unit_of_measurement: "GBP/kWh", valid_from: iso(at(0, 23, 30)) });
  add(`sensor.${e}_current_demand`, 486, { friendly_name: "Demand", unit_of_measurement: "W" });
  add(`sensor.${e}_current_accumulative_consumption`, 6.4, { friendly_name: "Today", unit_of_measurement: "kWh" });
  add(`sensor.${e}_current_accumulative_cost`, 1.38, { friendly_name: "Today cost", unit_of_measurement: "GBP" });
  add(`sensor.${e}_current_standing_charge`, 0.5323, { friendly_name: "Standing charge", unit_of_measurement: "GBP" });
  add(`binary_sensor.${e}_off_peak`, "off", { friendly_name: "Off peak" });
  add(`sensor.${g}_current_rate`, 0.0634, { friendly_name: "Gas rate", unit_of_measurement: "GBP/kWh" });
  add(`sensor.${g}_current_accumulative_consumption_kwh`, 18.2, { friendly_name: "Gas today", unit_of_measurement: "kWh" });
  add(`sensor.${g}_current_accumulative_cost`, 1.15, { friendly_name: "Gas cost today", unit_of_measurement: "GBP" });
  add(`sensor.${g}_current_standing_charge`, 0.3165, { friendly_name: "Gas standing charge", unit_of_measurement: "GBP" });
  // Helpers
  add("timer.kitchen_1", "idle", { friendly_name: "Timer 1", duration: "0:10:00" });
  add("todo.delivery_emails", "2", { friendly_name: "Delivery emails" });
  add("todo.shopping_list", "5", { friendly_name: "Shopping list" });
  return s;
}

const events = () => [
  { summary: "School run", start: { dateTime: iso(at(0, 15, 15)) }, end: { dateTime: iso(at(0, 15, 45)) } },
  { summary: "Swimming lesson", start: { dateTime: iso(at(0, 17, 30)) }, end: { dateTime: iso(at(0, 18, 15)) } },
  { summary: "Recycling collection", start: { date: day(1) }, end: { date: day(2) } },
  { summary: "Dentist", start: { dateTime: iso(at(1, 9, 0)) }, end: { dateTime: iso(at(1, 9, 30)) } },
  { summary: "Book club", start: { dateTime: iso(at(2, 19, 30)) }, end: { dateTime: iso(at(2, 21, 0)) } },
  { summary: "Grandparents visiting", start: { date: day(4) }, end: { date: day(5) } },
];

const forecast = (type) => {
  const conds = ["partlycloudy", "sunny", "cloudy", "rainy", "partlycloudy", "sunny", "cloudy"];
  if (type === "daily") { return conds.map((c, i) => ({ datetime: iso(at(i, 12)), condition: c, temperature: 15 - (i % 3), templow: 8 + (i % 2), precipitation_probability: c === "rainy" ? 70 : 10 })); }
  return Array.from({ length: 24 }, (_, i) => ({ datetime: iso(NOW.getTime() + i * 3600e3), condition: i > 14 && i < 18 ? "rainy" : "partlycloudy", temperature: 14 - Math.abs(i - 4) / 3, precipitation_probability: i > 14 && i < 18 ? 60 : 5 }));
};

const parcels = () => [
  { uid: "p1", summary: "Your parcel is out for delivery today", status: "needs_action", description: `uid:p1\nfrom:Royal Mail <no-reply@royalmail.example>\ndate:${new RealDate(NOW.getTime() - 3 * 3600e3).toUTCString()}\n---\nYour parcel from Garden Supplies Co is out for delivery today and will arrive between 11:00 and 13:00.` },
  { uid: "p2", summary: "Your order has been dispatched", status: "needs_action", description: `uid:p2\nfrom:Amazon <shipment-tracking@amazon.example>\ndate:${new RealDate(NOW.getTime() - 26 * 3600e3).toUTCString()}\n---\nYour order of "Desk lamp" has shipped and is on its way, arriving Friday.` },
  { uid: "p3", summary: "Delivered: your parcel", status: "needs_action", description: `uid:p3\nfrom:DPD <noreply@dpd.example>\ndate:${new RealDate(NOW.getTime() - 50 * 3600e3).toUTCString()}\n---\nYour parcel has been delivered to your front door.` },
];
const shopping = () => ["Milk", "Bread", "Apples", "Coffee beans", "Washing-up liquid"].map((t, i) => ({ uid: `s${i}`, summary: t, status: i === 4 ? "completed" : "needs_action" }));

const favourites = {
  title: "Favorites", can_expand: true, children: [
    { title: "Morning Coffee", media_content_id: "fav1", media_content_type: "favorite_item_id", can_play: true, can_expand: false, thumbnail: "img/art-4.svg" },
    { title: "Golden Hour", media_content_id: "fav2", media_content_type: "favorite_item_id", can_play: true, can_expand: false, thumbnail: "img/art-1.svg" },
    { title: "Focus Flow", media_content_id: "fav3", media_content_type: "favorite_item_id", can_play: true, can_expand: false, thumbnail: "img/art-2.svg" },
    { title: "Kitchen Disco", media_content_id: "fav4", media_content_type: "favorite_item_id", can_play: true, can_expand: false, thumbnail: "img/art-6.svg" },
    { title: "City Radio", media_content_id: "x-sonosapi-stream:demo", media_content_type: "favorite_item_id", can_play: true, can_expand: false, thumbnail: "img/art-5.svg" },
    { title: "Rainy Day Jazz", media_content_id: "fav6", media_content_type: "favorite_item_id", can_play: true, can_expand: false, thumbnail: "img/art-3.svg" },
  ],
};

export function makeHass(opts = {}) {
  const states = makeStates(opts);
  const listeners = [];
  const hass = {
    states,
    locale: { language: "en-GB", number_format: "language", time_format: "24" },
    language: "en-GB",
    config: { latitude: 51.5, longitude: -0.12, time_zone: "Europe/London", unit_system: { temperature: "°C", length: "km" }, currency: "GBP" },
    user: { is_admin: true, name: "Demo" },
    themes: { darkMode: !!opts.dark },
    entities: {}, panels: {},
    hassUrl: (p) => p,
    formatEntityState: (st) => `${st.state}${st.attributes.unit_of_measurement ? ` ${st.attributes.unit_of_measurement}` : ""}`,
    callService: async (domain, service, data, target, notify, returnResponse) => {
      if (domain === "weather" && service === "get_forecasts") { return { response: { "weather.home": { forecast: forecast((data && data.type) || "daily") } } }; }
      return { context: {} };
    },
    callApi: async (method, path) => (path.startsWith("calendars/") ? (path.includes("calendar.family") ? events() : []) : []),
    callWS: async (msg) => {
      switch (msg.type) {
        case "todo/item/list": return { items: msg.entity_id === "todo.delivery_emails" ? parcels() : shopping() };
        case "media_player/browse_media": return favourites;
        case "history/history_during_period": {
          // A made-up 6-hour usage curve for numeric sensors; door, motion and light changes for the rest.
          const out = {}; const t0 = new RealDate(msg.start_time).getTime(); const t1 = new RealDate(msg.end_time).getTime();
          (msg.entity_ids || []).forEach((id, k) => {
            const st = states[id]; const num = st && !isNaN(Number(st.state));
            const pts = []; const n = 72;
            for (let i = 0; i <= n; i++) { const tt = t0 + (t1 - t0) * i / n; const v = num ? Math.round(300 + 220 * Math.abs(Math.sin(i / 7 + k)) + (i > 40 && i < 50 ? 1800 : 0) + (i % 9 === 0 ? 400 : 0)) : (i % 2 ? "on" : "off"); pts.push({ s: String(v), lu: tt / 1000 }); }
            out[id] = pts;
          });
          return out;
        }
        case "logbook/get_events": {
          const pick = (msg.entity_ids || []); const evs = [];
          const add = (id, state, minAgo) => { if (pick.includes(id)) { evs.push({ entity_id: id, state, when: (NOW.getTime() - minAgo * 60000) / 1000 }); } };
          add("climate.living_room", "heat", 12); add("binary_sensor.living_room_window", "on", 25);
          add("climate.kitchen", "heat", 95); add("climate.bedroom", "off", 160);
          add("binary_sensor.garden_motion", "on", 3); add("binary_sensor.front_door_motion", "on", 48);
          add("binary_sensor.front_door_motion", "off", 46); add("binary_sensor.front_door", "on", 47); add("binary_sensor.front_door", "off", 46);
          add("alarm_control_panel.home", "disarmed", 90); add("alarm_control_panel.home", "armed_night", 600);
          add("binary_sensor.front_door_ding", "on", 47);
          return evs.sort((a, b) => a.when - b.when);
        }
        case "config_entries/get": return [];
        case "config/device_registry/list": case "config/entity_registry/list": case "config/area_registry/list": return [];
        case "lovelace/config": return {};
        default: return null;
      }
    },
    connection: {
      subscribeMessage: async (cb, msg) => { if (msg.type === "weather/subscribe_forecast") { setTimeout(() => cb({ type: msg.forecast_type, forecast: forecast(msg.forecast_type) }), 50); } listeners.push(cb); return () => {}; },
      subscribeEvents: async () => () => {},
    },
  };
  return hass;
}

export const DEMO_PHOTOS = ["photo-coast.svg", "photo-mountains.svg", "photo-lake.svg", "photo-fields.svg"].map((f, i) => ({ id: `demo${i}`, u: `img/${f}?v`, w: 1600, h: 1066, t: NOW.getTime() - (i + 2) * 40 * 86400e3 }));
