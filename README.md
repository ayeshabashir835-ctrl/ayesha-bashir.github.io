# Ayesha Bashir — Academic Website

A plain HTML/CSS/JavaScript site. There is no build step, so you can edit every file in Notepad.

```
index.html  about.html  research.html  publications.html
teaching.html  skills.html  certifications.html  contact.html
assets/css/style.css     all colours, fonts and animation
assets/js/config.js      YOUR SETTINGS (CV, photo, profile links)
assets/js/main.js        menu, scroll animations, network background
assets/img/              favicon and (later) your photo
assets/cv/               put your CV PDF here
sitemap.xml, robots.txt  replace YOUR-USERNAME after publishing
```

## 1. Preview on Windows
Unzip the folder, then double-click `index.html`. It opens in your browser, and all pages and links work offline.

## 2. Before publishing, fill in `assets/js/config.js`
Open it in Notepad and set any of these:
- `cvFile`: put a public CV at `assets/cv/cv.pdf`, then write `"assets/cv/cv.pdf"`. Leave out referee emails, date of birth and home address.
- Photo: your portrait is already included as `assets/img/profile.jpg`. To change it, replace that file with a new square JPG of the same name.
- `googleScholar`, `orcid`, `github`, `researchGate`: paste each full profile URL.

Empty values show a neat "To be added" label, so nothing is ever a broken link.

## 3. Publish free on GitHub Pages
1. Create a free account at github.com (for example, username `ayeshabashir`).
2. Click **New repository** and name it exactly `YOUR-USERNAME.github.io`. Make it **Public** and click Create.
3. Click **uploading an existing file**. Drag in **everything inside** this folder (the HTML files and the `assets` folder), not the folder itself. Click **Commit changes**.
4. Go to **Settings → Pages**, set Source to **Deploy from a branch**, set Branch to **main** and folder to **/ (root)**, then click Save.
5. After 1–3 minutes your site is live at `https://YOUR-USERNAME.github.io`.
6. Replace `YOUR-USERNAME` in `sitemap.xml` and `robots.txt`, and upload those two files again.
7. Add the site link to your LinkedIn profile, email signature and CV.

To update later, open the repository, click a file, click the pencil icon, edit, and choose **Commit changes**. To replace a file, upload it again with the same name.

## 4. Updating the content
Each page has HTML comments in CAPITALS (for example `NEW PUBLICATION:`) marking where to copy a block.
- **New paper:** in `publications.html`, copy one `<article class="card lift pub ...">` block, paste it above the newest one and edit it. Do the same on `index.html` if you want it featured.
- **New certificate:** in `certifications.html`, copy one `<article class="card lift cert ...">` block. Use real verification links only.
- **New teaching term:** in `teaching.html`, copy one `<li class="tl-item card">` block to the top and move the `current` class and the "Current" badge to it.
- **Full author list for the 2024 paper:** search for `et al.` in `index.html` and `publications.html` and replace it.
- **After your PhD:** change "Sep 2023 – Present" and "In progress" in `about.html` and `index.html`, and change "PhD Mathematics Scholar" to your new title in the header text of every page (use Find & Replace).
- **Fonts:** headings use Google Fonts (Lora and Inter). To use built-in fonts only, delete the three marked lines in the `<head>` of each page.

## Redesign (December 2026)
- `assets/js/viz.js` draws every animated picture. To add one: `<figure class="viz"><canvas data-viz="hh"></canvas></figure>`. The names are listed at the top of that file.
- `assets/js/lab.js` holds the clickable Wiener index and the formula pop-ups.
- Empty profiles and empty sections are hidden. Add links in `assets/js/config.js`, or search for `hidden until` in `research.html` and `skills.html`.
- Project process animation (Skills page): edit the step texts in `skills.html`, inside `proc-data`.
