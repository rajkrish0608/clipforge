# ClipForge 🎬

![Next.js](https://img.shields.io/badge/Next.js-14-black.svg?style=flat&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg?style=flat&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-3.0-38B2AC.svg?style=flat&logo=tailwind-css&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.0-2D3748.svg?style=flat&logo=prisma&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Payments-6772E5.svg?style=flat&logo=stripe&logoColor=white)

> **Export in 4K. Free. No CapCut Required.**

ClipForge is a browser-based video editor SaaS built for displaced CapCut users. It processes video 100% client-side using FFmpeg.wasm so your footage never leaves your device.

---

## ✨ Features

- **Browser-based editing** — No app, no install, no upload
- **FFmpeg.wasm** — Trim, cut, merge, speed adjust locally
- **AI Captions** — OpenAI Whisper API with word-level timestamps  
- **4 aspect ratios** — 9:16 (TikTok/Reels), 16:9 (YouTube), 1:1 (Instagram), 4:5 (Portrait)
- **Export tiers** — 720p free (with watermark) / 1080p Creator / 4K Pro
- **Stripe billing** — Creator ($12/mo) and Pro ($29/mo) subscriptions
- **Referral system** — 1 month Pro credit per paying referral
- **Cloudflare R2** — Asset storage with signed URLs (optional)
- **BullMQ** — Export job queue via Redis (optional)

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd ClipForge
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
# Edit .env.local with your credentials
```

### 3. Start Database (Docker)

```bash
docker-compose up db redis -d
```

### 4. Run Migrations

```bash
npm run db:push
```

### 5. Start Dev Server

```bash
npm run dev
# Open http://localhost:3000
```

---

## 🏗 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 App Router |
| Language | TypeScript |
| Styling | Tailwind CSS + custom design system |
| Database | PostgreSQL + Prisma ORM |
| Auth | NextAuth.js (Google OAuth) |
| Payments | Stripe (subscriptions + webhooks) |
| Video | FFmpeg.wasm (client-side) |
| AI | OpenAI Whisper API |
| Storage | Cloudflare R2 (S3-compatible) |
| Queue | BullMQ + Redis |
| Deploy | Vercel (frontend) + Fly.io (optional workers) |

---

## 🗂 Project Structure

```
ClipForge/
├── app/
│   ├── page.tsx              # Landing page
│   ├── editor/page.tsx       # Main video editor
│   ├── login/page.tsx        # Login page
│   └── api/
│       ├── auth/[...nextauth]/   # NextAuth
│       ├── webhooks/stripe/      # Stripe webhook
│       ├── checkout/             # Stripe checkout session
│       ├── captions/             # OpenAI Whisper
│       └── referral/             # Referral system
├── components/
│   └── editor/
│       ├── Timeline.tsx          # Drag-and-drop timeline
│       ├── VideoPreview.tsx      # Preview canvas
│       ├── Toolbar.tsx           # Editor controls
│       └── CaptionEditor.tsx     # Caption styles & editing
├── lib/
│   ├── ffmpeg.ts             # FFmpeg.wasm singleton
│   ├── prisma.ts             # Prisma client
│   ├── auth.ts               # NextAuth options
│   ├── stripe.ts             # Stripe client + plan config
│   ├── r2.ts                 # Cloudflare R2 helpers
│   ├── queue.ts              # BullMQ export queue
│   └── utils.ts              # Shared utilities
├── prisma/schema.prisma      # DB schema
├── types/editor.ts           # TypeScript types
├── Dockerfile                # Multi-stage container
├── docker-compose.yml        # Local dev services
└── .env.example              # Env var template
```

---

## 📦 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set all env vars in the Vercel dashboard. Note: Vercel provides COOP/COEP headers via `next.config.mjs` for FFmpeg.wasm SharedArrayBuffer.

### Fly.io (Full Stack)

```bash
# Install flyctl
brew install flyctl

# Login and deploy
flyctl auth login
flyctl launch --dockerfile Dockerfile
flyctl secrets set DATABASE_URL="..." NEXTAUTH_SECRET="..." # etc.
flyctl deploy
```

---

## 🛠 Stripe Setup

1. Create products in [Stripe Dashboard](https://dashboard.stripe.com)
2. Add price IDs to `.env.local`:
   - `STRIPE_CREATOR_PRICE_ID` — $12/mo recurring
   - `STRIPE_PRO_PRICE_ID` — $29/mo recurring
3. Set up webhook endpoint: `https://your-domain.com/api/webhooks/stripe`
4. Copy webhook secret to `STRIPE_WEBHOOK_SECRET`

### Events to listen for:
- `checkout.session.completed`
- `customer.subscription.updated`
- `customer.subscription.deleted`

---

## 🤝 Referral System

Every user gets a unique referral code at sign-up. When a referred user upgrades to a paid plan, the referrer automatically gets 1 month extended on their Pro subscription (handled in the Stripe webhook).

Share URL format: `https://clipforge.app/signup?ref=<code>`

---

## 📄 License

MIT
