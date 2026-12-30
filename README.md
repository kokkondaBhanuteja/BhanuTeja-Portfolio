# Bhanu Teja Kokkonda Portfolio

A minimal, multi-page static portfolio. Plain HTML + CSS + JavaScript — no build step.

## Structure

```
index.html        Home (hero, stats, what I do, featured projects)
about.html        Bio, skills, education
experience.html   Work timeline (Tapza, Nervaya, Infosys)
projects.html     Project grid
cv.html           CV page (prints cleanly)
contact.html      Contact details + Netlify form
css/              base · layout · components · animations
js/               components.js (nav/footer inject) · main.js (reveals, smooth scroll)
partials/         nav.html · footer.html  (edit nav/footer ONCE here)
images/           project screenshots, profile photo, share image
resume.pdf        Downloadable résumé
```

## Run locally

The nav/footer load via `fetch()`, so you must **serve** the folder (don't open the HTML as `file://`):

```bash
cd bhanu-portfolio
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy to Netlify

- **Drag & drop:** zip this folder (or drag it) into the Netlify dashboard.
- **Git:** push to GitHub and connect the repo (no build command; publish directory `.`).
- The contact form (`contact.html`) uses **Netlify Forms** — it activates automatically once deployed; submissions appear in your Netlify dashboard.

## Editing

- **Content** lives directly in each `*.html` page.
- **Nav / footer** are shared — edit `partials/nav.html` and `partials/footer.html` once.
- **Colors / fonts / spacing** are CSS variables at the top of `css/base.css`.

Built with HTML · CSS · JS.
