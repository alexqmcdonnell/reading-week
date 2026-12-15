# Reading Week · Autumn Term

Browser edition · 15 December 2026 · game build 17

Build 17: hold jump as you rise from a dive and you break the surface in one motion, straight into the pop. Races play a real song, Open Road by Jason Shaw, in place of the synthesised theme. Sound and music are back the moment you return to the game tab. The lakeshore path by Outpost Eight no longer hugs the island loop; it runs inland with one clean link across.

Build 16: jump while swimming for a little pop up out of the water, like a water polo player, with a splash on the way up and down.

Build 15: no falling: a big drop is just a thud you hear and feel through the camera, and you keep moving. Ring your bell on a race start line to set off, and every Loose Leaf race has its own song, which lifts on the final stretch and ends in a fanfare on the line. Paths are the fast lines: grass, sand and dirt are a little slower, while descents now really run (coasting down a steep hill nearly doubles your old speed, and pedalling reaches full pace). Plants are always full size and dissolve in at the edge of view instead of growing near you; walking or riding through them leaves a gentle sway behind you. Nesting geese keep honking, charging and bonking until you leave their patch. A dozen buildings that sat on the edge of a path (the ferry terminal, Wetlands Cabin, the Woodshop, Common Soup, The Late Fee and a few high street shops among them) step back onto their own ground, and cornices, bands, piers and plinths now meet cleanly at building corners instead of leaving gaps or doubled posts.

Build 14: plants grow in as you approach again, as they did before. Bike spills are gone: ride, jump, turn and carve freely. Ordinary jumps land cleanly; only a real fall (about four metres or more) lands with a heavy thud, its own sound, a crouch and a camera dip, and the falling whoosh is kept for real drops. Holding Dismount swings the off leg up over the bike instead of through it. Book Bikes is quicker and built on timing: six orders a round, a gold ring marks each customer and an approach ring closes on it, throw when they meet (Perfect / Good / Too early / Too late), with the order count and cue on screen.

Build 13: the Loonlight sign on Horseshoe Pier reads the right way round from the town side. Smoother edges on the low quality setting, sharper roads and paths at a glance, smaller fonts and game script, no sound download when sound is off, and the Sandwich Orbit theme rests the audio when it finishes.

Build 12: the library riders are now Book Bikes, a delivery peloton. Ring alongside to join; the group carries you and you throw each order (in a parachute case) to the student waving for it. Meeting someone officially is a celebration with their face and where you met. Take a corner too fast and you'll spill; the nearest passer-by runs over to check on you, and that's how you meet. The Sandwich Orbit Society blasts straight up off the pad and has its own synthesised theme.

Build 11: meeting people. First you just chat; the next time you trade names (the very first person asks yours). After that they may remember you, and you try to remember them: right on, close or a friendly correction. Talk buttons no longer show names. Doorways have a crease that hops you off your bike once; tap Dismount to hop off quickly, or hold it to coast on one pedal and let go to step off. Steady pedalling builds more top speed, especially downhill. Geese beat their wings in flight.

Build 10: walkers hold their line. Ring your bell and they step aside with a thank-you; come up fast and they jump. Riding into a doorway hops you off and leaves the bike outside. At a standstill the rider leans and puts a foot down. A quiet place name appears under the map as you enter an area or arrive. A drop from a height whooshes and lands with a crouch and a beat's pause. Action buttons are single verbs. No one is on a phone. Flag football spells out hold-and-release.

Build 9 smooths the paper map's flight. It eases through corners and re-routes without snapping, and on arrival it points nose-down over the spot, spins and glows with a chime, then tucks back into your bag. The bell now only rings when you're on a bike.

Build 8 removes the Find a bike button. To ride, walk up to a bike and borrow it.

Build 7 fixes a crash when a glider landing sets a new distance record. Desktop action buttons now follow people and objects in the world. The geese have found some quieter places to nest. Existing saves remain compatible on the same origin.

## Put it online

The game is already built. Upload the contents of `site/` to an ordinary static HTTPS host. The home page opens `game/`. When the store is included, its page lives at `store/` and its Play buttons lead to the game. Both can sit under the same directory on a larger site.

To serve the game at the root of its own domain, publish just the contents of `site/game/` instead. In that case, follow STORE.md to point the storefront there. Keep directory index serving enabled and end directory URLs with a slash. Only the site directory needs to be public.

For a local check, open a terminal in the folder containing this file and run

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory site
```

Open http://127.0.0.1:8000/game/ with a current WebGL 2 browser. On Windows, use `py -3` in place of `python3`. Stop the server with Control+C. Local files opened by double-clicking HTML commonly block modules, terrain or audio.

## Hosting notes

* All resources are local. No account, platform API, database or application server is needed.
* Serve `.js` as text/javascript, `.css` as text/css, `.mp3` as audio/mpeg, `.woff2` as font/woff2 and `.bin` and `.land` as application/octet-stream. Keep paths and filename case intact.
* Keep the bytes of isle.land unchanged. Its internal compression is decoded by the game. Do not declare that compression as an HTTP Content-Encoding. Avoid SPA fallbacks returning HTML for missing assets.
* Revalidate HTML and week.js on updates. Upload all release files together. Test both a cold start and a page reload.
* Saves, preferences and photos stay in the browser profile on the same origin. Changing domain, protocol or port starts a separate save. These files contain no player data. Use a stable origin for future updates. Use separate subdomains for independent installations if players should have distinct journals.
* Retain the font licences in type/, the Three.js licence in vendor/ and the music and field recording credits in audio/CREDITS.txt.

## Edit and rebuild

The 814 files inside `game-source/src/` include every source module and the original runtime assets. `game-source/bundle.mjs` is the release bundler. Use Node.js 22.13+ or 24 with npm.

```sh
cd game-source
npm install
npm run build
```

The build creates `game-source/dist/`. Copy that folder's contents into `site/game/` when you want to update the playable build. The prebuilt site requires no npm install.

## Check the extracted files

From the folder containing this guide, run `python3 verify.py`. This checks all supplied files against their SHA-256 manifests before you edit them. If using the separate packages, keep both folders named `game` and `store` beside one another inside the same `site` directory, or point the store to your chosen game URL.
