# Explorer.Company — Islay’s Travel to Western Mongolia

A frontend-only expedition website. Deep green, ivory and amber editorial design; locally generated geography, landscapes, and vehicle geometry. Nothing is sent to a server. No external images, model downloads, maps API, API keys, backend, database, email service, or payment integration.

## Start the actual React + Three.js project

Node.js 20+ and npm are recommended. From this directory:

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually http://localhost:5173). To build and check the production output:

```bash
npm run test
npm run build
npm run preview
```

`dist/` is the static site for any static host. Vite uses a relative base path. Localhost or HTTPS is recommended for Web Crypto and stable browser storage. The locally bundled Fredoka and Nunito fonts are installed with npm; there are no CDN font requests at runtime.

## Open immediately, without npm

Open `offline-preview.html` in a normal browser. The standalone file embeds a locally available React 16 UMD runtime and the same class-based app UI, with a native procedural WebGL/Canvas renderer instead of the React Three Fiber scene adapter. It uses rounded system font fallbacks. The primary Vite application is React 18, Three.js, React Three Fiber, Drei, and bundled Fredoka/Nunito. If the browser restricts local-file storage or Web Crypto, serve the files locally (e.g. `python -m http.server 8000`) and use localhost. The optional `scripts/make-preview.cjs` is the authoring environment's standalone generator; it needs local React UMD and TypeScript installations (paths configurable by environment variables), and is not needed for the Vite build.

## Main features

- Procedural Earth shader with hand-coded, simplified geographic outlines; camera rotates then travels toward 46.86° N, 103.84° E. Golden Mongolia highlight and beacon, orbit, replay, and Soft Motion control. A native WebGL/CPU Canvas renderer is the fallback for unavailable WebGL. The offline preview has the same functional globe controls.
- Four seasons, three routes, three driving styles and instant estimates. Base price $3,500 per person; season and route/driver modifiers are illustrative. All travellers use the same example rate. Actual child rates are not asserted.
- Procedural Land Cruiser 79 Double Cab and rooftop tent model; drag to orbit. All vehicle dimensions/parts are stylised primitive geometry rather than manufacturer CAD. Landscape art and expedition airplane are generated from inline SVG.
- Twelve-stop interactive route map with keyboard-selectable markers and stop chips; expandable 24-day sample itinerary; inclusion/exclusion lists; FAQ; supplied 5.0/17-review rating labelled as unverified. No invented testimonials or impersonated portraits.
- Local sign-up and login, validation for invalid email, short password, short name, duplicate email, wrong credentials. Passwords are not stored in plaintext: salted SHA-256 verifiers are used for a demo only. This is not production-grade authentication. Never use real passwords. The plane lights up and animates on success and tilts/shakes on error; reduced motion disables animation.
- Two-step trip proposal with contact details, month/flexible dates, counters, driving style, notes, local confirmation and deletion. A proposal is NOT a booking and no email is sent.

## Data and storage

`src/data.js` contains all tour content and calculation rules. `src/geometry.js` contains geographic and vehicle primitive definitions. `src/Art.jsx` contains SVG landscape, icons and plane graphics. `src/Scenes.jsx` contains the requested React Three Fiber/Drei scenes, and `src/FallbackScenes.jsx` contains native WebGL and Canvas fallback renderers. `src/App.jsx` contains the React app, and `src/styles.css` includes responsive and reduced-motion styling.

The app uses only the `explorer.*` localStorage keys: `selection`, `soft`, `users`, `session`, `proposals`. Logout clears the local session, deleting a proposal updates the stored list, and clearing browser site data deletes all saved content. Browser storage is not an encrypted database or authorization boundary. Do not enter sensitive information.

## Verification and limitations

The standalone preview was visually inspected in Chromium and tested at 375, 390, 768, 1024, and 1440 CSS pixels with no document horizontal overflow. Browser automation covered the menu, live price calculation, Ulgii map selection, all 24 itinerary days, FAQ, five invalid auth scenarios, successful local signup/login, local proposal validation/save/delete, and no uncaught JS errors. The browser environment blocked local URL navigation and WebGL; testing used the actual HTML in a blank document with a test storage adapter and SHA-256 bridge, so a real-origin storage/reload integration test and the primary Vite/R3F WebGL runtime remain unverified. Native Web Crypto and serialization are independently tested by `npm run test`. The CPU procedural globe and vehicle rendered in the inspected preview. Package registry DNS was inaccessible, so `npm install`/`npm run build` could not be executed here; dependency-based project needs an install/build verification on your machine. No deployment was performed.

All routes, geographical shapes, descriptions, example equipment, sample day plans and price modifiers are illustrative and must be confirmed by the actual operator. The map is not navigation-grade. No live booking, pricing, current festival dates, or Google rating verification is provided.

Standalone third-party runtime: React and ReactDOM v16.0.x, Copyright Facebook, Inc., MIT licensed. The embedded UMD sources retain their license notices. The main project uses npm-managed dependencies under their respective licenses.


## MONAD immersive visual layer

MONAD is the presentation brand for the same Western Mongolia / Islay expedition. The original data, four seasonal options, route lengths, driving styles, prices, 12 stops, 24-day itinerary, local demo account and proposal storage are unchanged. The opening uses a scroll-scrubbed five-scene sequence with no visible next-season teaser at rest. The seasonal visuals continue to use the existing procedural SVG landscape artwork; no external photographs were added. Soft motion switches to ordinary stacked content. The globe bundles Natural Earth 1:50m country and land geometry (public-domain geographic data via world-atlas), not hand-drawn continent shapes; its terrain shading is procedural, not a satellite image. Each marker uses the original stop coordinates, which are editorial/demo estimates rather than surveyed navigation points. Globe destination selection updates the existing route map. The SVG fallback uses the same geographic geometry. No map API keys, backend, or runtime asset requests are needed. Legacy explorer.* localStorage keys are intentionally retained for compatibility. Run npm install, npm test, and npm run build before deploying. Manually verify scroll motion, reduced motion, focus dropdown, marker selection, WebGL fallback, mobile scrolling, pricing and proposal persistence.


### Destination-led seasonal content

The same five-scene MONAD design now highlights Orog Lake (spring), Khongoryn Els (summer), Bayan-Ölgii (autumn) and the Altai Mountains (winter). The original seasonal indexes, procedural visual components, route stops, coordinates, itinerary, estimates, interactions and local storage remain intact. Destination highlights describe editorial possibilities rather than guaranteed seasonal access or bookings.
