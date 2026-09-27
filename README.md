# Ekshu & Anvita · Save the Date

A scroll-told invitation for our wedding: Jaipur on 19–20 February 2027, with the reception in Jabalpur on 26 February 2027.

The site reads like an invitation suite you open by scrolling:

1. **The gatefold.** A painted Jaipur haveli doorway (marigold garlands, a jasmine curtain, carved doors, brass diyas) opens in 3D to reveal the invitation.
2. **The Pink City.** A Hawa Mahal–style palace rises under kites while a caparisoned elephant walks past.
3. **The lotus pond.** A Kamal Talai pond framed by painted banana plants, where two Gond fish swim towards each other.
4. **Pichwai.** Mango trees, a lotus stalk and two adorned cows meet beneath the dates.
5. **The celebrations.** Five hand-painted cards are dealt onto the table: Haldi, Sangeet, Phere, the Jaipur reception and the Jabalpur reception.
6. **Save the dates.** Parrots on a flowering branch, and add-to-calendar buttons that download `.ics` files.
7. **Sign-off.** Two birds circle each other: two hearts, one forever.

The art mixes Pichwai (Rajasthan, where the wedding is) with Gond (Madhya Pradesh, where Jabalpur is), plus Mughal-miniature botanicals.

## How it's built

- **Art.** Every illustration is generated as SVG by a small drawing toolkit in `tools/art` and written to `assets/art`. The toolkit draws hand-wobbled ink lines, Gond contour-dash fills, fish-scale and dot patterns, gold foil and a watercolour filter.
- **Motion.** [GSAP](https://gsap.com) ScrollTrigger and [Lenis](https://lenis.darkroom.engineering) smooth scrolling are vendored in `assets/vendor`. Each scene is a tall section with a sticky stage and a scrubbed timeline; the next scene slides over it.
- **Type.** Cinzel, Cormorant Garamond and Tiro Devanagari Hindi, self-hosted in `assets/fonts`.
- **Reduced motion.** Visitors who ask their device for less motion get a calm, fully open page without scroll effects.

## Editing

- Words live in `index.html`; colours and layout in `assets/css/site.css`; scroll choreography in `assets/js/site.js`.
- Calendar events are in the `EVENTS` object in `assets/js/site.js`.
- To change the art, edit the scenes in `tools/art/scenes`, then run `npm run art` (or `node tools/art/build.mjs door cards` to rebuild only some scenes).

## Run locally

```
npm install        # only needed to rebuild art or re-vendor libraries
npm run serve      # then open http://localhost:8000
```

To publish, turn on GitHub Pages (Settings → Pages → deploy from a branch, root folder). No build step is needed.
