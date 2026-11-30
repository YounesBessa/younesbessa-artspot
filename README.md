# ArtSpot

ArtSpot is a small **Ionic / Angular mobile app** for browsing and adding **street-art works**. It has a gallery of artworks, a detail page for each one, and a form to add a new artwork that pre-fills its location from the device's GPS.

It is a **solo school project** from February 2022, written for a mobile development course (Ionic + Capacitor). The UI is in French.

## Origin of the code

The native and Ionic scaffolding was **adapted from another project used as a template**, a "CityTravel" app with the package `fr.rdelbaere.citytravel`:

- The Android `MainActivity.java` was in `android/app/src/main/java/fr/rdelbaere/citytravel/`. Its `package` line had been renamed to `fr.younesbessa.artspot`, but the folder had not. It is now in `java/fr/younesbessa/artspot/`.
- Some of the app code still follows the city model of that template:
  - the unused `countryFlag` pipe (flag images from flagcdn.com),
  - the add page originally put the **city name** in the artwork's `name` and the **country code** in `location`.

The app-specific parts are the artwork model, the pages and texts, the landing page, the theme and the `data.json` sample.

## Features

- **Landing page** with a "Explorez notre galerie" button.
- **Gallery** (`/list`): artwork cards with picture and name. The list is cached with Capacitor Storage.
- **Artwork detail** (`/show/:id`): picture, name, location and date added. Tap the location or date to expand or collapse it (`appExpandable` directive).
- **Add an artwork** (`/add`): a validated form (name of 3 to 60 characters, `https://` image URL, location). On a device, the location is pre-filled with the current city through Capacitor Geolocation and the Cordova Native Geocoder. The date is set automatically when you save.
- **Header** showing the device battery level (Cordova Battery Status, device only).
- **Camera test page** (`/view/:id`): opens the camera through Capacitor Camera and shows the photo. Nothing in the app links to it yet.
- 404 page for unknown routes.

## Tech stack

- Ionic 6 + Angular 13, TypeScript 4.4, RxJS 6
- Capacitor 3 (Android and iOS projects committed): Storage, Geolocation, Camera, Splash Screen, Status Bar, Keyboard, Haptics
- Cordova plugins through Awesome Cordova Plugins: Battery Status, Native Geocoder
- REST back-end: any JSON API exposing `/arts`. The repo ships a `data.json` meant for [json-server](https://github.com/typicode/json-server).

## Project structure

```
src/app/
├── pages/
│   ├── home/        landing page
│   ├── list/        gallery
│   ├── show/        artwork detail
│   ├── add/         add form (geolocation + reverse geocoding)
│   ├── view/        camera test page
│   └── not-found/
├── components/      header (title + battery), loader, error
├── directives/      appExpandable
├── pipes/           countryFlag (unused, left over from the template)
├── services/        ArtService (HTTP + Storage cache)
├── models/art.ts
└── modules/shared/  SharedModule (components, pipe, directive)
src/environments/    apiUrl for dev / prod
data.json            sample database for json-server
android/  ios/       Capacitor native projects
```

## Configuration

There are no environment variables. The API URL is set in `src/environments/`:

| File | `apiUrl` |
| --- | --- |
| `environment.ts` (dev) | `http://127.0.0.1:3000/arts/` |
| `environment.prod.ts` | `https://api.artspot.fr/arts/` (school-project URL, probably not online) |

The API must support `GET /arts/`, `GET /arts/:id` and `POST /arts/`. An artwork has the shape `{ id, name, picture, location, date }`.

## Install and run (web)

Requires Node.js. The web build was checked with Node 24 and npm 11.

```bash
npm ci
npm run api      # json-server on http://127.0.0.1:3000 serving data.json (fetched with npx on first run)
npm start        # ng serve, http://localhost:4200
```

Other scripts: `npm run build` (output in `www/`), `npm run lint`, `npm test` (Karma).

Note that json-server writes new artworks into `data.json`.

## Run on a device

```bash
npm run build
npx cap sync
npx cap open android   # or: npx cap open ios
```

Use a phone for the geolocation, reverse geocoding and battery features. They rely on native or Cordova plugins and do nothing in a browser. When the app runs on a phone, `apiUrl` must point to an address the phone can reach (not `127.0.0.1`).

## Limitations

- The `/view/:id` camera page is a prototype: nothing links to it and the picture is not saved anywhere.
- The production API (`api.artspot.fr`) is not part of this repo.
- The artwork list cache is only refreshed when you add an artwork from the app. Changes made on the server are not picked up until the app storage is cleared.
- No authentication. Anyone who can reach the API can add artworks.
- The native Android and iOS builds were not rebuilt while preparing this README. Only the web build was checked.
