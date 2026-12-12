# DesiWear Store

A modern React + TypeScript ecommerce storefront showcasing DesiWear’s curated South Asian fashion collections. Built with Vite, Tailwind CSS, Zustand, react-hook-form, and react-helmet-async, the app features optimized SEO metadata, product filters, CRM event tracking, and a responsive, accessible UI.

Built as a project during my MSc in Computing at Liverpool John Moores University. It is a study project, not a commercial client store.

## Prerequisites

- Node.js 18 or newer (project tested with Node 22)
- pnpm 8 or newer (`npm install -g pnpm` if you don’t have it)

## Getting Started

```bash
# Install dependencies
pnpm install

# Start the Vite dev server
pnpm dev

# Run tests
pnpm test

# Lint the codebase
pnpm lint

# Type-check and build for production
pnpm run build
```

The app starts at http://localhost:5173/ by default.

## Project Structure

```
├── src
│   ├── components          # Reusable UI components (Navbar, ProductCard, etc.)
│   ├── pages               # Route pages (Home, Products, ProductDetails, Cart, Checkout, Login)
│   ├── store               # Zustand stores for auth, cart, CRM
│   ├── schema              # Zod schemas for form validation
│   ├── hooks               # Custom hooks (CRM helpers)
│   ├── assets              # Static images and mapping helper
│   ├── data                # Product catalog JSON
│   └── index.css           # Tailwind base styles
├── public                  # Public assets
├── vite.config.ts          # Vite configuration
└── tsconfig*.json          # TypeScript configs
```

## Environment Variables

By default the project uses local JSON data and does not require environment variables. If you introduce external APIs (e.g., CRM provider) you can create a `.env` file and access values via `import.meta.env`.

## Available Scripts

- `pnpm dev` – start the Vite dev server with HMR
- `pnpm test` – run Jest + Testing Library unit tests
- `pnpm lint` – run ESLint
- `pnpm run build` – type-check and build a production bundle (`dist/`)
- `pnpm preview` – serve the production build locally

## Testing

Jest and React Testing Library cover key UI flows. You can run tests in watch mode with `pnpm test -- --watch`.

## SEO & Performance

- Page-level metadata handled via `react-helmet-async`
- Structured data (schema.org/Product) for product detail pages
- Lazy-loaded product imagery and Vite’s optimized builds for fast First Contentful Paint
- Accessible, mobile-first Tailwind components

## CRM & Social Integrations

- CRM Zustand store records checkout events and interaction notes for future follow-up
- Product detail pages log interest interactions and surface share links for major social platforms
- Footer includes accessible social follow links (Instagram, Facebook, TikTok, Twitter, YouTube)

## Deployment

1. Run `pnpm run build`
2. Deploy the `dist/` folder to your hosting provider (Netlify, Vercel, Cloudflare Pages, etc.)
3. Ensure HTTPS is enforced and configure any environment variables or API endpoints as needed

## License

MIT © Khaled Salem
