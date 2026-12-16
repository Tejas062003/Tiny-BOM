# Tiny BOM

A small live model of Mumbai airport (BOM / VABB): real aircraft on a map drawn from OpenStreetMap.
Adapted from [Tiny BLR](https://github.com/notacp/tiny-blr) (GPL-2.0-or-later; see NOTICE).

## Run it

You need Node 20 or newer and an internet connection. There is nothing to install.

    node tools/data/xplane.mjs    # optional, once: adds stand and service road detail
    npm start

Open http://localhost:8787. The first start downloads the airfield from OpenStreetMap (it can take a minute or
two) and keeps it in `data/airport.json`. If it fails, look in `data/server.log` and start again.

## Change things

- Map area: `BBOX` and `OSM_QUERY` in `src/config.mjs`. Set `REFRESH_MAP=1` to download the map again.
- Which terminal an airline is sent to: search `Terminal 2` in `src/world.mjs`.
- Which way is up: `up` in `public/view.js` (0 is north up). The Turn button also turns the view.

## Good to know

- How many aircraft you see depends on volunteers' receivers near Mumbai.
- Stands and terminals are estimates; nothing comes from the airport itself.
- Not affiliated with the airport or any airline. Not for navigation.
