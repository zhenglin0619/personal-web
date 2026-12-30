# Interactive Personal Portfolio Website

**Live site:** [zhenglin.netlify.app](https://zhenglin.netlify.app/)

My personal portfolio, built as an interactive 3D "latent space." Each glowing point cloud is a cluster (Education, Experiences, Researches, Projects, and Interests). Click a cluster to fly to it, then open its nodes for details, links, and media.

## Tech Stack

- **Framework:** Next.js (App Router, static export), React, TypeScript
- **3D scene:** Three.js with React Three Fiber, using custom shaders for the point clouds
- **UI and motion:** Tailwind CSS, Framer Motion, Lucide icons
- **Hosting:** Netlify

## Project Structure

```
my-portfolio/
├── public/                      # Images, PDFs, audio, and video served as-is
└── src/
    ├── app/                     # Root layout, page, and global styles
    └── components/latent-space/
        ├── LatentSpaceScene.tsx # 3D point-cloud scene and camera motion
        ├── LatentSpaceShell.tsx # UI overlay, popups, and all site content
        └── types.ts
```

## Running Locally

```bash
cd my-portfolio
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build` (static export to `out/`) and `npm run lint`.

## Editing Content

All text lives in the `clusterContent` object in `LatentSpaceShell.tsx`. Each entry supports:

| Field | Purpose |
|---|---|
| `label` | Name shown on the node |
| `popupTitle` | Popup heading (defaults to `label`) |
| `subtitle` / `subtitleNote` | Bold line under the heading, with optional plain text after it |
| `summary` | Dates and location |
| `details` | Bullet points; write `[text](url)` to add an inline link |
| `logo` | A key of `LOGOS`, shown next to the heading |
| `detailUrl` / `detailLabel` | Button under the bullet points (label defaults to "View in Detail") |

## Deployment

Netlify builds from `my-portfolio/` (see `netlify.toml`) and publishes the static `out/` folder on every push to `main`.

## License

Source code is licensed under [Apache 2.0](LICENSE).

Personal content (resume, thesis, slides, photos, artwork, videos, and written text) is © Zhenglin Wang, all rights reserved. Third-party media (music, album art, movie posters, and logos) belong to their respective owners and are not covered by this license.
