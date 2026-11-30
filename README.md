# Wedding-website
Ekshu and Anvita

## Version 2: "A wedding in five acts" (branch `claude/design-v2`)
The wedding as a theatre production, after the playbill-kit reference:

1. **Opening**: curtains part on a lit marquee sign with the names.
2. **The arrival**: the doli and baraat walk on from opposite wings, each on its own stage, at the same scale.
3. **The ticket**: dates, venue and a live countdown; tearing the stub adds all five events to your calendar (`assets/v2/ekshu-anvita.ics`).
4. **The programme**: Mehendi, Haldi, Sangeet, Phere and Reception as Acts I–V, swiped on phones.
5. **The venue**: Gopal Bagh Resort, with a maps link.
6. **Stickers** that wiggle when tapped, and the curtain call.

Extra assets: `assets/v2/favicon.svg` (monogram), `assets/v2/og.png` (link preview for WhatsApp and
iMessage), `assets/v2/ekshu-anvita.ics` (calendar). Illustrations come from `assets/art/`, built by
`tools/prepare_art.py` from `assets/originals/`.

Once the site has a public address, change the `og:image` meta tag in `index.html` to an absolute URL
so link previews show the image.
