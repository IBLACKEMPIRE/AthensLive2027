# Athens Live

An offline-first web app for a family trip to Athens, 29 December 2026 to 4 January 2027. It installs to the Home Screen on iPhone and Android. There is no account, server, analytics or paid service.

**This repository is public. Never commit bookings, names or trip files.** Personal details live only on each phone and in the trip files you create there.

## Put it on a phone

1. Open the site: `https://iblackempire.github.io/AthensLive2027/`
2. **iPhone:** in Safari, tap Share, then Add to Home Screen. **Android:** in Chrome, open the menu and tap Install app.
3. Open Athens Live **from the Home Screen**. On iPhone the installed app keeps separate data from Safari, so do the next steps there.
4. Open the family invitation link, or More > Settings > Import trip file.
5. More > Offline map > Download, on Wi-Fi.
6. Turn on airplane mode, close the app, open it again and check the plan and the map.

## Publish

Push to `main` or run the workflow by hand. It updates the `gh-pages` branch, which GitHub Pages serves. If Pages is set to build from a branch, a push made by the workflow may not refresh the site on its own; push any commit to `gh-pages` to refresh it. GitHub Pages is free for public repositories. The workflow downloads the Greece extract from Geofabrik, builds the Athens map pack and publishes everything. The map build is cached until `tools/build_map.py` changes.

To host it elsewhere, download `athens-live-site` from the latest workflow run, unzip it and upload the folder to any HTTPS static host.

If the map step fails, the app is still published without a map, and `/map-log.txt` on the site shows why. `/map-check.txt` shows route and place checks on the real pack.

## What works

| Feature | Status |
| --- | --- |
| Seven-day plan: add, edit, tick off, delete | Works offline |
| Flights, hotel, emergency contacts, checklist, favourites | Works offline |
| PDF and photo viewer | Works offline |
| Place pages: what it is, a tip for children, hours | Works offline |
| A map of each day: numbered stops, walking routes, distances | Offline after the map download. Rides are drawn as straight dashed lines |
| Taxi: price estimate from the official tariff, opens Uber with the trip filled in, Bolt and Freenow with the address copied | Estimate works offline. Ordering, live price and tracking happen in the taxi app |
| Airport to hotel: cheapest sensible way, steps, comparison for the whole group | Offline |
| Walking time, distance and when to leave before each stop in the plan | Offline after the map download |
| Before you fly: tickets, tables, check-in, with links and ticks | Links need internet |
| Family group: chat, locations, one shared trip on all phones | Needs internet; works offline and sends later. Encrypted on the phone (AES-256-GCM), kept and passed on by four public Nostr relays. The key is only in the invitation link or the private family file |
| Login with phone number and personal code; one manager | Each code is random (10 characters) and made on the manager's phone. The login entry on the relays is encrypted with a key derived from phone and code (PBKDF2, 600,000 rounds). Everyone signs what they send, and other phones reject changes to the plan, flights, hotel, people and shared documents that the manager did not sign. Removing a person changes the group key |
| Family album: photos and videos from everyone, arranged by capture time; slideshow; film (MP4, made on the phone); ZIP by day | Needs internet to share. Photos are resized to 2560 px and lose their location; videos up to 300 MB go as they are. Files are encrypted on the phone and kept on public Blossom servers, which promise no storage time, so the phone that added a file puts it back if it disappears |
| Slideshow and film music | Nine real recordings (public domain or CC BY, credited in the app and at the end of the film), a generated music box, or a song from the phone. Downloaded when chosen |
| Who is online | A phone reports every 90 seconds while the app is on screen; encrypted like everything else |
| Short walks | No walk in a day plan takes 15 minutes or more (10 or 20 can be chosen): a longer one becomes a metro ride with directions, or a taxi. Metro times are estimates |
| Restaurants near you | From OpenStreetMap, no ratings |
| Shared documents | Only after someone confirms sharing. Encrypted in the same way |
| Place videos | Streamed from YouTube on tap; needs internet |
| Appearance | Bright holiday look, night look, or same as phone |
| Budget in EUR and ILS, shared costs, who owes what | Works offline. The rate is typed in or fetched on request |
| Map with 3D buildings, search, categories, GPS position | Offline after one download |
| Walking routes, turn-by-turn, rerouting, avoiding steps | Offline, on real OpenStreetMap paths, while the app is open |
| Family positions | Last position someone sent, by message or QR code. Not live |
| Meeting points | Works offline |
| Christmas markets with walking time from the hotel, and a to-do list per day | Works offline |
| Weather | Saved when online, with a timestamp. MET Norway first, then Open-Meteo, then the forecast from the last build |
| Greek phrases | Text offline. Speech needs a Greek voice on the phone |
| Reminders | By adding the plan to the phone calendar |
| Hebrew by default; English, Arabic and Greek in Settings | All screens, right-to-left where needed |
| Hebrew street and area names on the map | Known names from a list, the rest spelled phonetically; directions also show the Latin spelling on street signs |
| Trip file with optional password | PBKDF2 (600,000 rounds) and AES-256-GCM |

## Not included

- Native Android APK and iOS app. The first needs the Android SDK; the second needs a Mac, Xcode and Apple signing.
- Background or live location tracking, Bluetooth or local Wi-Fi sync, separation alerts and battery sharing. Web apps can't do these. WhatsApp Live Location covers live tracking.
- Offline driving and transit directions. The app links to Google Maps for those.
- Satellite imagery, terrain, and video. The photographs are openly licensed and credited in the app (More > Settings > Photo credits) and in `assets/photos.json`. Some festive pictures are not of the place they sit beside, and are labelled so.
- Separate encryption of files on the phone. They are protected by the phone's own lock.
- Automatic reading of booking PDFs. Details are typed in.

## Known limits

- Building heights missing from OpenStreetMap are drawn at 10 m.
- Walking routes follow OpenStreetMap and don't know about closures or gates that are locked at night.
- The phone may clear web app data if storage is very low. Create a trip file as a backup.
- Opening hours, prices and events were checked on 28 December 2026 and have source links in the app.

## Build and test

    npm ci
    pip install -r tools/requirements.txt
    npm run test:map     # synthetic street grid used by the tests
    npm test             # data, routing, search, currency, time zones
    npx playwright install chromium && npm run test:e2e
    npm start            # http://localhost:8080/AthensLive2027/

Real map pack: `python tools/build_map.py athens.osm.pbf mapout`, then `npm run build`.

### Test report, 28 December 2026

22 data and routing tests and 27 browser tests pass in Chromium at phone size. They cover airplane-mode cold start, an interrupted map download that resumes, offline map, search, routing, rerouting, PDF viewing, encrypted export and import, blocked location, all screens in four languages, and landscape.

The real map pack (33 MB, 174,981 junctions, 34,743 places) is checked on every publish. The result, including walking routes between the listed places, is in `/map-check.txt` on the site and in the workflow summary; a problem there does not stop publishing. The browser tests use a synthetic street grid.

**Not tested:** a physical iPhone or Android phone, Safari, real GPS while walking, screen readers, low battery and full storage.

## Licences and costs

Map data © OpenStreetMap contributors, ODbL 1.0. Software licences are in `THIRD_PARTY_LICENSES.txt`. Running cost is zero: GitHub Pages, MET Norway, Open-Meteo and frankfurter.dev are free for this use.
