# Ekshu & Anvita · Save the Date

A single-page scroll story for our wedding. Jaipur, 19–20 February 2027, with the reception in Jabalpur on 26 February 2027.

The art mixes **Gond** (bold ink outlines filled with dashes, dots and fish-scale patterns) with **Pichwai** (saffron grounds, lotus ponds, mango trees, adorned cows, peacocks). All of it is hand-built SVG in `assets/art.js`. There are no image files and no build step.

## Scenes
1. **Sunset**: the Gond sun sets between two peacocks and the sea rises.
2. **Night sea**: the invitation text unfolds while two fish swim towards each other.
3. **Pichwai**: mango trees grow, a lotus stem rises, two cows meet, and the Jaipur dates appear.
4. **Dates**: a sideways-scrolling row of arched cards, one per function (Haldi, Sangeet, Phere, Reception in Jaipur, Reception in Jabalpur).
5. **Mark your calendars**: "Add to calendar" buttons that download `.ics` files.
6. **Tree of life**: the sign-off.

## Editing
- Text lives in `index.html`.
- Colours are CSS variables at the top of `assets/styles.css`.
- Scroll choreography: any element with `data-from` / `data-to` gets a `--t` value (0→1) as its scene scrolls through that window. The CSS uses `--t` to drive the motion.
- Calendar events are in the `EVENTS` object in `assets/main.js`.

## Run locally
```
python3 -m http.server
```
Then open http://localhost:8000. To publish, turn on GitHub Pages (Settings → Pages → deploy from this branch, root folder).
