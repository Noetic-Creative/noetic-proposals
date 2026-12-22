# Noetic proposals

Static site served by Vercel at **proposals.noetic.io**. Pushing to `main` deploys it.

## Where things live

```
proposals/<brand>/<piece>-<4 chars>/       proposals, recaps, capabilities, media plans, strategy
reports/<brand>/<piece>-<4 chars>/         performance reports, dashboards, competitive analysis
landing-pages/<brand>/<piece>-<4 chars>/   landing pages, quizzes, case study pages
creative/<brand>/<piece>-<4 chars>/        creative reviews, storytelling decks, file deliveries
archive/<old folder>/                      tests and broken uploads
hub/                                       searchable index of everything, behind a password
StellarM22-Quiz/                           stays at the root because it gets direct pushes
```

Every page is a folder with an `index.html` and, if needed, `assets/` referenced with relative paths.

## Rules

- **Old links keep working.** `vercel.json` redirects every old root folder to its new place. Never delete those lines.
- **Every page carries the Plausible tag** before `</head>`. The publishing server adds it by itself. If you push by hand, add it:
  `<script defer data-domain="proposals.noetic.io" src="https://plausible.io/js/script.js"></script>`
- **The hub reads `hub/catalog.json`.** The publishing server updates it on every publish. A folder pushed by hand shows up on the next publish.
- To fix a title, brand or type in the hub, edit its entry in `hub/catalog.json`.
- The hub password is the `HUB_PASSWORD` environment variable in Vercel.
