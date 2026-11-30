# Website Package - Instructions for Coding Assistants

## Tech Stack

- **React** with TypeScript
- **Vite** for dev server and build
- **Tailwind CSS** for styling
- **shadcn/ui** (new-york style) for UI components — **do NOT hand-edit `src/components/ui/` files**
- **Magic UI** for animations and effects
- **wouter** with browser routing
- **lucide-react** for icons

## Component Guidelines

### Use shadcn/ui Components First

**ALWAYS prefer shadcn/ui components over custom implementations.**

Before creating any UI component, check if shadcn already provides it:

```bash
# IMPORTANT: Run from packages/website/, NOT from repo root
cd packages/website

# Add a new shadcn component
npx shadcn@latest add <component-name>

# Add a Magic UI component
npx shadcn@latest add "@magicui/<component-name>"
```

Available shadcn components: https://ui.shadcn.com/docs/components
Available Magic UI components: https://magicui.design/docs/components

### Current UI Components

Located in `src/components/ui/`:

**From shadcn/ui:**

- `alert`, `badge`, `button`, `separator`, `sonner`, `switch`, `tooltip`

**From Magic UI:**

- `animated-gradient-text`, `animated-shiny-text`, `aurora-text`
- `hyper-text`, `magic-card`, `neon-gradient-card`, `particles`
- `sparkles-text`, `text-animate`, `typing-animation`

**Custom:**

- `highlighter`, `kbd`, `spinner`

### Styling Rules

1. **Prefer Tailwind classes** over custom CSS
2. Support dark mode via `dark:` classes
3. Use CSS variables from `src/index.css` for theme colors

## Project Structure

```
src/
├── pages/
│   └── home/            # Nav Agent landing
├── components/
│   ├── ui/              # shadcn/ui + Magic UI (DO NOT hand-edit)
│   ├── Header.tsx
│   └── Footer.tsx
├── i18n/                # Internationalization
├── router.tsx           # Homepage + redirect unknown routes home
└── main.tsx             # App entry
```

## Routing

Uses wouter browser routing. The public site is the Nav Agent homepage at `/`. Any other path redirects home.

```tsx
// main.tsx
<Router base={routerBase}>
    <PagesRouter />
</Router>
```

**Key rules:**

- Do not add docs, GitHub, or third-party marketing routes to the public site
- **Never use `~` prefix** in Link hrefs — it bypasses the base path entirely

### SPA on static hosts

Instead of `404.html` redirects, the build copies `index.html` into every route directory. Add new routes to the `SPA_ROUTES` array in `vite.config.js`.

## Configuration Files

| File              | Purpose                 |
| ----------------- | ----------------------- |
| `components.json` | shadcn/ui configuration |
| `vite.config.js`  | Vite build + SPA routes |
| `tsconfig.json`   | TypeScript config       |

## Commands

```bash
npm start            # Dev server (from root)
npm run build:website    # Build website (from root)
```
