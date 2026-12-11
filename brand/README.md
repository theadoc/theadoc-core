# theadoc brand

Logos and colours for the theadoc apps, drawn in the single-stroke style of the history-map icons.

## Letters

`glyphs.mjs` draws lowercase letters as round-capped strokes on the 24-unit icon grid: stroke 2, baseline 20, x-height 8, ascenders at 4. Bowls are circles of radius 4. It has the letters of "theadoc" and "schule", and a phone and a laptop drawn to letter height. `layout()` sets text with fixed spacing and `\n` for stacked lines. Add a letter to `glyphs` before using it.

Wordmarks are stroked in `currentColor`, so they take the text colour where they are inlined. Every stroke has `pathLength="1"`, so CSS can draw a wordmark on with `stroke-dasharray: 1` and an animated `stroke-dashoffset`.

| File | Use |
| --- | --- |
| `theadoc.svg`, `theadoc-stacked.svg` | theadoc header, loading screens |
| `theadoc-schule.svg`, `theadoc-schule-stacked.svg` | schule header, sign-in |
| `theadoc-desktop.svg`, `theadoc-mobile.svg` | app headers, with their device mark |
| `favicon.svg` (+ 180, 192, 512 px PNGs), `favicon-schule.svg` (+ 180 px PNG) | "t" and "ts" tiles for browsers, home screens and the installed web app |
| `icon-desktop.svg` (+ PNGs), `icon-mobile.svg` | app icons: a "t" on the device |
| `launcher_foreground.xml`, `wordmark_mobile.xml` | Android vector drawables |

## Colours

`palette.mjs` holds the shared colours under daisyUI's variable names: paper (`base-200`), surface (`base-100`), lines (`base-300`), ink (`base-content`), `muted`, thea green (`primary`), its tint, and `error`. Apps keep their semantic extras, such as schule's subject colours.

| File | Format | Used by |
| --- | --- | --- |
| `colors.daisyui.css` | daisyUI theme override | theadoc |
| `colors.tailwind.css` | Tailwind `@theme` | theadoc-desktop |
| `colors.css` | CSS custom properties | schule.theadoc |
| `colors.xml` | Android colour resources | theadoc-mobile |

## Updating

Run `node brand/build.mjs` (needs `rsvg-convert`) and commit `brand/out/`. Each app copies the files it uses into `vendor/theadoc-brand/` and records the core commit in `vendor/theadoc-brand.pin.json`. No app reads this repository at build or run time.
