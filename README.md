# kareem-serria-portfolio — Kareem Mohammed Serria Website

A professional, single-page biography website for **Kareem Mohammed Serria** — Website Designer, Front-End Developer, Software &amp; Hardware Engineer, and Student at the Faculty of Computers and Information. Inquiries: **01210544925**.

Built with plain HTML, CSS, and JavaScript — no build step, no dependencies.

## Preview

Open `index.html` in any modern browser. For local serving:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Animated photo backgrounds

The remaining supplied photograph is optimized and used as an **ambient animated background** rather than a foreground photo card:

- `assets/kareem-portrait-02.jpg` (from *WhatsApp Image 2026-12-22 at 8.01.30 PM.jpeg*)

Two differently framed, slowly drifting layers (Ken Burns scale/pan) crossfade behind a darkening veil so the text stays legible. They appear in the **Hero**, subtly in **Biography**, and full-bleed in the **Atmosphere** interlude, with scroll parallax in the hero.

## Included animations

- Animated preloader with KMS monogram and progress bar
- Character-by-character hero name reveal and rotating typed role
- Canvas particle constellation with connecting lines
- Crossfading, drifting photo backgrounds with dark veil and parallax
- Scroll-triggered section reveals and staggered heading words
- Animated statistics counters and skill progress bars
- Scroll progress bar, header blur morph, active navigation highlight
- 3D tilt cards, floating badges, magnetic buttons, parallax glows
- Custom cursor with contextual labels (desktop pointer devices)
- Animated marquee and scroll-driven approach timeline
- Hero floating geometric shapes, glowing sparkles, and shimmering accent lettering
- Ambient floating orbs and drifting grid lines in every section
- Animated wave divider and gradient-sweeping marquee text
- Staggered skill rows, stats pop-in, toolkit chips, and hover spotlights
- Click ripples on buttons, pulsing process markers, and pointer parallax
- Floating identity card and snapshot card, plus scroll-parallax atmosphere backdrop
- Fast-scroll / anchor-jump reveal catch-up so no content is ever stuck hidden

All motion respects `prefers-reduced-motion` and works on mobile.

## Contact setup

- **Call:** `tel:01210544925`
- **WhatsApp:** `https://wa.me/201210544925`
- **LinkedIn:** `https://www.linkedin.com/in/kareem-serria-b83a71456/`
- **Copy number:** clipboard button with confirmation message
- **Inquiry form:** validates name + message and opens WhatsApp with the inquiry prefilled (no backend needed)

## Personalize it

| What | Where |
| --- | --- |
| Phone number | `index.html` (`01210544925` in header, hero, about, contact, footer) and `script.js` (`phone` / `whatsappNumber`) |
| Background photos | Replace the files in `assets/` or edit the `background-image` URLs in `.photo-backdrop__layer--one` / `--two` in `styles.css` |
| Biography text & stats | `index.html` — search for `data-count` to change the numbers |
| Skill bars | `index.html` — adjust the qualitative label and `--level` width for each skill |
| Accent colors & fonts | `:root` variables at the top of `styles.css` |
