# Screenshots

The files in this folder are **styled placeholders** so the README renders cleanly before real captures exist. They are not final artwork.

| File | Recommended capture | Suggested size |
|---|---|---|
| `01-hero.svg` | Masthead, step flow, and primary actions | 1600 × 1000 |
| `02-upload.svg` | Empty state / dropzone and input rail | 1600 × 1000 |
| `03-parameters.svg` | Parameter panel with presets and live switch | 1600 × 1000 |
| `04-results.svg` | Four result cards with counts and timings | 1600 × 1000 |
| `05-overlay.svg` | Overlay view with legend, or diff view | 1600 × 1000 |
| `06-mobile.svg` | Mobile layout at 390 px | 1000 × 1500 |
| `07-sift.svg` | SIFT image pair, keypoint figures, and match view | 1600 × 1000 |

## How to replace them

1. Start the backend and frontend, then run through the workflow so the figures show real data.
2. Capture each view at the suggested size. Use the browser's device toolbar for the mobile capture.
3. Export as PNG (or WebP) and keep the same file name, changing the extension to `.png` / `.webp`.
4. Update the `src` attributes in `../README.md` so they point to the new files.
5. Optimise the images — aim for under 500 KB each:
   ```bash
   npx sharp-cli -i docs/screenshots/01-hero.png -o docs/screenshots/01-hero.png resize 1600
   # or use pngquant / oxipng
   ```
6. For the optional demo animation, record a 10–15 s clip at 1280 × 800 and export a GIF under 5 MB.

## Optional

- `architecture.svg` is the pipeline diagram; edit the SVG directly if the data path changes.
- Keep the editorial palette (`#faf8f3` paper, `#1e1c18` ink, `#7b2d26` accent) so real screenshots and placeholders blend in before all captures are ready.
