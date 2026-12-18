# Daniyal Badshah — Portfolio

Monochrome charcoal, cinematic levitating-rock 3D antigravity portfolio site. Plain HTML/CSS/JS — no build step.

## Run locally
```bash
python -m http.server 8000
# open http://127.0.0.1:8000
```
(Opening `index.html` directly also works; a local server is closer to production.)

## Deploy
- **GitHub Pages:** push these files to a repo (e.g. `daniiyalll.github.io` for the root domain), then Settings → Pages → deploy from `main` / root.
- **Vercel:** import the repo or drag-and-drop the folder; framework preset "Other", no build command, output directory = root.

## Notes
- Three.js + Google Fonts load from CDN; if offline, the hero falls back to an SVG levitating rock with a 2D canvas dust/bokeh field and system fonts.
- Update content in `index.html`; project screenshots live in `assets/`.
