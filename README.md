# Aryan Bhutada — Portfolio

My personal portfolio. Two ways to experience it, both hand-built with no framework
and no build step — just HTML, CSS and vanilla JavaScript.

- **`index.html`** — a premium animated portfolio (particles, scroll reveals, animated
  headings, project filter, journey timeline).
- **`game.html`** — a 3D driving game (Three.js): explore a low-poly world, drive to the
  glowing monuments to open each section, with a minimap, day/night cycle and physics.

```
portfolio/
├── index.html      # classic animated site
├── styles.css      # design system + animations
├── main.js         # site interactions
├── game.html       # 3D driving-game portfolio (Three.js via CDN)
└── assets/         # photos
```

## Run it locally

Open `index.html` (or `game.html`) directly in a browser, or serve the folder:

```bash
cd portfolio
python3 -m http.server 8080
# visit http://localhost:8080
```

> The 3D game loads Three.js from a CDN, so it needs an internet connection.

## Updating daily (the workflow I use)

```bash
cd ~/Desktop/portfolio
git add .                       # stage all changes
git commit -m "describe what changed"
git push                        # send to GitHub
```

## Roadmap

- [ ] Custom 3D car & richer world for the game
- [ ] Ramps / jumps / drifting
- [ ] Deploy live (GitHub Pages)
- [ ] More projects & case studies

---
Built by Aryan Bhutada · Nagpur, India
