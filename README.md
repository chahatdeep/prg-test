# PRG website: test copy

**Live:** https://chahatdeep.github.io/prg-test/

This is a test copy of the rebuilt website of the
[Perception and Robotics Group (PRG)](https://prg.cs.umd.edu) at the University of Maryland, hosted
on GitHub Pages so it can be reviewed before it replaces the site at prg.cs.umd.edu.

This repository holds only the **finished website**: plain HTML, CSS, JavaScript, pictures and
videos. It has no build step. GitHub Pages serves the files exactly as they are.

## What's on the site

- **Home:** highlights slideshow, about, people, sponsors
- **Research:** Publications (searchable, by year), Current Research, Software & Datasets,
  Research Facilities, and every project page of the old site
- **Teaching:** courses and their past semesters
- **Media:** press coverage and podcasts
- **PRG Seminar:** upcoming and past talks
- **Join Us:** open positions and how to apply

All page addresses of the old prg.cs.umd.edu still exist, under `/prg-test/` here.

## Features

- Light and dark mode: light by default on computers, dark on phones. A visitor's choice is
  remembered.
- Works on phones, tablets and computers.
- Fast: pictures and videos come in light copies sized for each screen (WebP, AVIF, compressed MP4).
  Videos only load when scrolled to, and YouTube players load only when someone presses play.
- Smooth motion between pages and in menus, switched off for visitors who ask their device for
  reduced motion.

## How it is made

The site is built with [Eleventy](https://www.11ty.dev/) from Markdown pages and JSON data files
(people, publications, news, courses, talks). The source project is kept separately. Since this copy
lives in a subfolder (`/prg-test/`), it is built with that folder in front of every address:

```
PRG_BASE=/prg-test npx @11ty/eleventy --output=<this folder>
```

The original full-size videos of the AMC project page are left out (GitHub Pages limits a site to
1 GB). That page plays lighter copies that look the same.

`.nojekyll` must stay: without it GitHub Pages hides the `_opt/` folder, which holds the light
picture and video copies.

## Updating

Rebuild from the source project as above, replace the files here with the new output (keeping
`README.md` and `.nojekyll`), commit and push. GitHub Pages publishes the new version within a
minute or two.
