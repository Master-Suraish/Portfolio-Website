# Suraish Kirshan | Portfolio Website

A fast, responsive portfolio website for **Suraish Kirshan**, a MERN Full Stack Developer from Karachi, Pakistan. It shows his projects, services, working process, education, certificates and contact links in one dark, modern page.

Built with plain HTML, CSS and JavaScript. No framework and no build step. All text lives in JSON files, so the content can be changed without touching the code.

![Desktop home page](screenshots/desktop-home.png)

## Features

- **Responsive design:** works on phones, tablets and desktops, with its own compact layout for small screens
- **Projects slider:** project cards with screenshots, tech tags, live demo and source code links
- **Services section:** what I build and what each service includes, plus a card for custom requests
- **How I work:** a simple 4 step process with connecting arrows
- **Education and certificates:** tabbed view, and a certificate viewer where the whole certificate fits the screen and can be zoomed in and out
- **FAQ:** collapsible questions and answers
- **Navigation:** sticky header, a "More" dropdown on desktop and a menu button on mobile
- **Visual effects:** animated star background, 3D tilt on the hero photo and cards, and reveal animations (reduced when the visitor prefers less motion)
- **Optional WhatsApp button:** a floating chat button that appears only when a number is added in the JSON file
- **SEO ready:** meta tags, Open Graph and Twitter preview image, JSON-LD structured data, `robots.txt`, `sitemap.xml` and `llms.txt`

## Screenshots

| Projects | Mobile |
| --- | --- |
| ![Projects section](screenshots/desktop-projects.png) | <img src="screenshots/mobile-home.png" width="260" alt="Mobile home page"> |

## Tech stack

- HTML5
- CSS3 (custom properties, grid, flexbox, media queries)
- Vanilla JavaScript (ES6+)
- JSON for all content

## Project structure

```
portfolio-site/
├── index.html          # page structure and SEO tags
├── style.css           # all styling
├── script.js           # renders the page from the JSON files
├── data/
│   ├── content.json    # profile, projects, services, FAQ, contact
│   └── education.json  # education and certificates
├── images/             # photo, project screenshots, certificates, share image
├── resume/             # resume PDF
├── screenshots/        # images used in this README
├── robots.txt
├── sitemap.xml
└── llms.txt
```


## About the author

**Suraish Kirshan**, self-taught MERN Full Stack Developer and BSCS student at Virtual University of Pakistan.

- LinkedIn: [suraish-kirshan](https://www.linkedin.com/in/suraish-kirshan)
- GitHub: [Master-Suraish](https://github.com/Master-Suraish)
- X: [@SuraishKirshan](https://x.com/SuraishKirshan)
