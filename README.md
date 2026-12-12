# PRG website: test copy

**Live:** https://chahatdeep.github.io/prg-test/

This is a test copy of the rebuilt website of the
[Perception and Robotics Group (PRG)](https://prg.cs.umd.edu) at the University of Maryland, hosted
on GitHub Pages so it can be reviewed before it replaces the site at prg.cs.umd.edu.

This repository holds only the **finished website**: plain HTML, CSS, JavaScript, pictures and
videos, served by GitHub Pages exactly as they are. Edits are made in the **source project** (kept
separately, see [Website structure](#website-structure)) and then rebuilt into this folder.

- [What's on the site](#whats-on-the-site)
- [Website structure](#website-structure)
- [Adding new research](#adding-new-research)
- [Building and publishing](#building-and-publishing)

## What's on the site

- **Home:** highlights slideshow, about, people, latest news, sponsors
- **Research:** Publications (searchable, by year), Current Research, Software & Datasets,
  Research Facilities, and a page for each project
- **Teaching:** courses and their past semesters
- **Media:** press coverage and podcasts
- **PRG Seminar:** upcoming and past talks
- **Join Us:** open positions and how to apply

All page addresses of the old prg.cs.umd.edu still exist (here under `/prg-test/`).

Also: light and dark mode (light on computers and dark on phones by default, and a visitor's choice
is remembered); layouts for phones, tablets and computers; light picture and video copies sized for
each screen; smooth motion, switched off for visitors who ask their device for reduced motion.

## Website structure

### This repository (the finished site)

```
index.html                 home page
publications/              Publications            (each page is a folder with index.html)
current-research/          Current Research
software/  research-facilities/  seminar/  open-positions/  people/  location/ ...
news.html  teaching.html  media.html  active-vision.html  AMC.html ...   (old .html addresses kept)
GapFlyt/  FeelAnyForce/  AMI-EV/ ...                   one folder per project page
cmsc426-fall2025/ ...  fall2022talk1/ ...              course pages and seminar talk pages
404.html                   "page not found" page
assets/site.css, site.js   look and behaviour of every page
img/                       photos, logos, banner slides, news and publication pictures
research/<Project>_files/  figures and videos of each project page
_opt/                      light copies of pictures and videos (made by the tools; pages use these)
.nojekyll                  keep it: without it GitHub Pages hides the _opt/ folder
```

### The source project (where edits are made)

The site is built with [Eleventy](https://www.11ty.dev/). Nearly all content is in **JSON data files**
and **Markdown pages**, so most updates mean editing one text file.

```
src/
  _data/                   the content, as JSON
    publications.json      every paper (Publications page)
    research.json          the themes on the Current Research page
    software.json          Software & Datasets
    slides.json            home page highlights slideshow
    news.json              news (newest three also on the home page)
    members.json           current lab members (photos and links are reused everywhere by name)
    alumni.json            former members
    sponsors.json, media.json, talks.json, courses.json, site.json (menu, about text, footer)
  research/<Project>.md    project pages, one Markdown file each (_example.md is a template)
  teaching/, seminar/      course pages and talk pages
  *.njk                    the main pages (home, publications, current research, ...)
  _includes/               shared page layouts (header, footer, cards)
  assets/site.css, site.js look and behaviour
public/                    pictures, PDFs and videos, served from the site root:
                           public/img/team/yiannis.jpg is linked as /img/team/yiannis.jpg
tools/                     helper scripts: light picture/video copies, link audit
eleventy.config.js         build settings
README.md                  the full editing guide
```

Requirements to build: Node.js 22 or newer. The picture tools also need Python with Pillow,
and ffmpeg for videos.

## Adding new research

A new paper usually touches a few of these, in this order. Every step is a small edit in the
source project. Preview with `npm run dev` (http://localhost:8080) while editing.

### 1. Add the paper to Publications

Put its teaser figure in `public/img/publications/`, then add an entry to
`src/_data/publications.json`. `year` decides which group it appears in. The newest paper is shown
first, so add it near the top:

```json
{
  "year": 2027,
  "date": "Jan 2027",
  "venue": "ICRA 2027",
  "title": "MyMethod: A Short Descriptive Title",
  "authors": "First Author, Second Author, Cornelia Fermüller, Yiannis Aloimonos",
  "summary": "One or two sentences (searchable, shown on some pages).",
  "image": "/img/publications/mymethod.jpg",
  "image_alt": "What the figure shows",
  "image_link": "/MyMethod/",
  "links": [
    { "label": "Paper", "url": "https://arxiv.org/abs/..." },
    { "label": "Project", "url": "/MyMethod/" },
    { "label": "Code", "url": "https://github.com/prgumd/..." }
  ]
}
```

Use `"fit": "contain"` for a picture that must be shown whole (a logo or a wide diagram) instead
of filling its frame.

### 2. Give it a project page (optional)

Copy `src/research/_example.md` to `src/research/MyMethod.md`, delete its `permalink: false` line
and fill in the header (title, venue, authors, links, teaser) and the text. The page appears at
`/MyMethod/`. Put its figures and videos in `public/research/MyMethod_files/`. The teaser at the
top can be a YouTube video (its ID), a video file or a picture:

```yaml
teaser:
  youtube: FSSqB7ag04w        # or  video: /research/MyMethod_files/teaser.mp4   or  image: ...teaser.jpg
  caption: "One sentence on what the video shows."
```

YouTube videos show a thumbnail and load the player only when someone presses play.

### 3. Feature it on Current Research

Each card on Current Research is one theme in `src/_data/research.json`. To list the new paper
under an existing theme, add it to that theme's `links`. Cards list papers newest first, so put it
at the top:

```json
{ "label": "MyMethod", "url": "https://arxiv.org/abs/...", "icon": "file" }
```

To add **people** to a theme, add their names to `researchers` exactly as written in
`members.json`. Their photo and link (website, else Google Scholar, else LinkedIn) are filled in
automatically. Keep Yiannis Aloimonos and Cornelia Fermuller first.

To start a **new theme**, add a whole card:

```json
{
  "title": "Theme Name",
  "url": "/MyMethod/",
  "image": "/img/research/my-theme.mp4",
  "body": "Two or three plain sentences on what the group does in this area and why.",
  "links": [{ "label": "MyMethod", "url": "https://arxiv.org/abs/...", "icon": "file" }],
  "researchers": ["Yiannis Aloimonos", "Cornelia Fermuller", "First Author"]
}
```

`image` can be a picture or a short silent `.mp4` loop (it plays when scrolled to). `url` is
optional. With it, the whole card links there.

### 4. List its code or dataset

Add an entry to `src/_data/software.json`. `kind` is `Code` or `Dataset` (the page's filter
buttons):

```json
{
  "kind": "Code",
  "year": 2027,
  "title": "MyMethod",
  "url": "https://github.com/prgumd/...",
  "image": "/research/MyMethod_files/teaser.jpg",
  "body": "What the release contains and what it is for.",
  "authors": "First Author, Second Author, Yiannis Aloimonos",
  "links": [{ "label": "Code", "url": "https://github.com/prgumd/..." }]
}
```

### 5. Put it in the home page slideshow (optional)

Add a slide at the top of `src/_data/slides.json` with the full-size picture (an animated GIF also
works):

```json
{ "title": "MyMethod: A Short Descriptive Title", "url": "/MyMethod/", "image": "/research/MyMethod_files/banner.png", "alt": "What the slide shows" }
```

then run `python tools/banner_images.py`. It makes light copies of the slide for every screen
size and points the slide at them.

### 6. Announce it in News (optional)

Add an item to `src/_data/news.json` (`"date": "2027-01-15"` format; the newest three show on the
home page):

```json
{
  "date": "2027-01-15",
  "tag": "Papers",
  "title": "MyMethod accepted to ICRA 2027",
  "summary": "Short text in **Markdown**.",
  "image": "/img/news/mymethod.jpg",
  "image_alt": "What the picture shows",
  "links": [{ "label": "Project page", "url": "/MyMethod/" }]
}
```

### 7. Make the light picture and video copies

After adding pictures or videos, build once and run the tools, so the new files load fast like the
rest:

```
npx @11ty/eleventy
python tools/optimize_images.py      pictures (WebP, AVIF for animations)
python tools/thumbs.py               faces and logos at exact sizes
python tools/optimize_videos.py      videos (lighter MP4 + still frame)
```

New pictures and videos show without these too. The tools only make the pages lighter.

### 8. Check before publishing

```
npx @11ty/eleventy
python tools/audit.py                lists broken links and missing pictures
```

## Building and publishing

**For prg.cs.umd.edu** (site at the root of the domain):

```
npm install          (once)
npm run build        writes the finished site to _site/; upload its contents to the web root
```

**For this test copy** (site in the `/prg-test/` subfolder, so every address gets that prefix):

```
PRG_BASE=/prg-test npx @11ty/eleventy --output=<this repository folder>
```

(In Windows PowerShell: `$env:PRG_BASE = "/prg-test"; npx @11ty/eleventy --output=<folder>; Remove-Item Env:PRG_BASE`.)

Then remove the original AMC videos from the output (`research/AMC_files/Movie*.mp4`; the page uses
lighter copies, and GitHub Pages limits a site to 1 GB), keep `README.md` and `.nojekyll`, commit and
push. GitHub Pages publishes the new version within a minute or two.
