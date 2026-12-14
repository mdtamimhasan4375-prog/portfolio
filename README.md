# MD Tamim Hasan — Portfolio Hub

Advanced static portfolio website (HTML/CSS/JS, no build step, GitHub Pages
compatible, relative paths throughout).

## Structure

- `index.html` — page sections: hero, live projects, services, process,
  about, FAQ, contact, footer
- `styles.css` — original design system, dark/light themes, responsive layout
- `projects.js` — project catalogue data (`window.PORTFOLIO_PROJECTS`)
- `script.js` — search / category filter / sort, theme toggle, scrollspy,
  reveal animations, counters, FAQ accordion, contact-form validation
- `images/` — local photography (see `images/SOURCES.md` for source + license)

## Adding a new project

1. Put the project image in `images/` and record it in `images/SOURCES.md`.
2. Add one object to the array in `projects.js` (name, category, type,
   description, image, imageAlt, url, tags, featured).
3. Cards, category chips, counts and stats update automatically.

## Contact form

Validated in the browser; submitting opens the visitor's email app with a
pre-filled enquiry addressed to mdtamimhasan4375@gmail.com. No data is sent
to or stored on any server.
