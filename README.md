# Ayoub Office Services - Tech Store

متجر إلكتروني متكامل لبيع منتجات الإعلام الآلي والخدمات المكتبية في الجزائر.

## التقنيات
- **Frontend**: React + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui
- **Backend**: Node.js + Express + TypeScript + Prisma (SQLite)
- **AI**: RAG pipeline with Transformers.js (semantic search)
- **Real-time**: Socket.io (live dashboard)
- **PWA**: Offline support + Service Worker

## التشغيل

### Frontend
```bash
npm install
npm run dev
```

### Backend
```bash
cd server
npm install
npm run dev
```

## المميزات
- 3 لغات (العربية / Français / English)
- واجهة تفاعلية مع خلفية متحركة
- مساعد AI ذكي مع RAG
- بحث بالصورة
- لوحة تحكم كاملة (إدارة المنتجات/الخدمات/الطلبات)
- PWA مع دعم offline
- سلة مشتريات ومفضلة
- مقارنة المنتجات

## Template preview videos

Animated scrolling previews for the template gallery cards (poster at rest, scrolling video on hover/visible).

Prereqs: `npm run build` (previews are generated from `dist/templates`), `ffmpeg` on PATH, and Google Chrome/Playwright available.

```bash
# generate previews for all templates (skips up-to-date, uses content hash)
npm run previews

# generate one template
npm run previews:one -- store

# generate several templates (comma-separated)
npm run previews:one -- store,agency

# force regenerate
node scripts/generate-previews.mjs --slug store --force
```

Outputs per template in `public/previews/<slug>/`:
- `preview.mp4` (H.264, faststart) + `preview.webm` (VP9) - muted looping scroll preview
- `poster.webp` - first-frame poster
- `fullpage.webp` - full-page screenshot fallback

To add a preview for a new template: add/build the template so it exists under `dist/templates/<slug>/`, then run `npm run previews:one -- <slug>`. The gallery card will pick it up automatically (`TemplatePreviewMedia` loads `/previews/<slug>/...` with thumb/fullpage fallback).
