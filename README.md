# Heera Hardware — About us

The story and values page for Heera Hardware, Hosapete. A static site built with
Astro and TypeScript and served by GitHub Pages.

## Local preview

Use Node.js 22.23.4 or newer. Install the dependencies and start Astro:

```powershell
npm ci
npm run dev
```

Then visit <http://localhost:4321>. Use `npm run check` for TypeScript checks,
or run `npm run build` and `npm run preview` to check the production build.

## Project files

| Path | Purpose |
| --- | --- |
| `src/pages/index.astro` | The page markup. |
| `public/style.css` | Layout, typography, and responsive styling. |
| `public/design-tokens.css` | Colour and type tokens shared with the wider site. |
| `src/client/script.ts` | Reveals, animations, interactive controls, and other page behaviour. |
| `src/client/footer.ts` | The footer wordmark animation. |
| `src/client/awards.ts` | Award details and certificate image paths. |
| `public/photos/`, `public/fonts/` | Local images and self-hosted typefaces. |
| `specs/`, `tasks.md`, `workflow.md` | The feature workflow, specs, and review records. |

## Deployment

Every push to `main` publishes the site with the
[`Deploy to GitHub Pages`](.github/workflows/deploy-pages.yml) workflow. The
workflow enables Pages on the repository the first time it runs.
It builds and uploads `dist/` using the repository's Pages base path.

The published address is `https://<owner>.github.io/<repository>/`.
