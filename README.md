# Oberon website

The website for **Oberon**, a dark fantasy dungeon roguelite by Gear Developments.
It's a static site (plain HTML, CSS and JS, with no build step), hosted on GitHub Pages:

https://nikita-pasternatskyi.github.io/oberon-website/

```
index.html
css/style.css
js/config.js      <- download link, version, size, requirements
js/main.js
assets/           <- images, fonts and data (media.js, boons.js)
.nojekyll         <- tells Pages to serve the files as they are
```

## Turning on GitHub Pages (once)

1. Push this repository to GitHub.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then branch
   `main` and folder `/ (root)`, and click **Save**.
4. After a minute or two the site is live at the address above. Every push to `main`
   updates it.

## Publishing a game build

Pages can't host files over 100 MB, so the build goes in a GitHub Release:

1. Zip the build **without** the
   `oberon-unity-project_BackUpThisFolder_ButDontShipItWithYourGame` folder.
2. Name the zip exactly `FellowShipBuild-Mono.zip`.
3. Attach it to the Release with the tag `Build` (replace the old file there).

The download button points at
`https://github.com/nikita-pasternatskyi/oberon-website/releases/download/Build/FellowShipBuild-Mono.zip`
(set in `js/config.js`). If you use a different tag or file name, change it there.
Update `version` and `size` in `js/config.js` when the build changes.

## After changing CSS or media data

Browsers cache these files, so bump the `?v=` number on `css/style.css` or
`assets/data/media.js` in `index.html` when you change them.

## Previewing locally

```powershell
python -m http.server 8000
```

then open http://localhost:8000.
