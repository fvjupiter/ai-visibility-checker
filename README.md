# {PROJECT_NAME}

> Built with the DO-Framework workspace.

## About

<!-- The builder agent will replace this section with a project description from PRD.md -->

TODO: Brief description of what this app does and who it's for.

## Getting Started

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Vercel](https://vercel.com/) (hosting + CI/CD)

## Project Structure

```
app/
  layout.tsx          Root layout
  page.tsx            Homepage
  (routes)/           App routes
components/           Shared UI components
public/               Static assets
```

## Development

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start dev server |
| `pnpm build` | Production build |
| `pnpm lint` | Run linter |

## Deployment

Deployed automatically on push to `main` via Vercel.
