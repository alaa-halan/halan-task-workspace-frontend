# Halan Task & Performance Workspace

Responsive bilingual (English/Arabic) task management and performance evaluation frontend for Halan.

## Stack
- React + TypeScript + Vite
- Lucide React icons
- Ubuntu (English) and Cairo (Arabic) via Google Fonts
- Local demo state persisted in browser storage

## Requirements
- Node.js 22.12+ (or 20.19+) and npm

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## GitHub Pages deployment
The repository includes `.github/workflows/deploy.yml`. In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. Pushes to `main` trigger the deployment workflow.

## Important limitations
This is a frontend prototype using sample data and browser storage. It is not connected to a production database or company authentication. Role switching is for demonstration only and is not a security boundary. Before real employee data is used, connect a backend (e.g. Supabase), implement server-enforced row-level access policies, and obtain IT/Security approval.
