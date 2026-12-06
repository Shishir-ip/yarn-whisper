# Yarn Whisper — Bespoke Crochet Artistry 🧶

E-commerce website for the Yarn Whisper handmade crochet brand.
Built with Next.js + Supabase, deployed on Vercel, with Telegram bot order notifications.

## Live
- **Website:** https://yarn-whisper.vercel.app
- **Admin studio:** https://yarn-whisper.vercel.app/admin (password set via `ADMIN_PASSWORD` env var)
- **Order tracking:** https://yarn-whisper.vercel.app/track — recent orders are also saved on the customer's device
- **Telegram bot:** @yarn_whisper_page_2004_bot (send `/start` to receive order notifications)

## Features
- Warm cream & brown brand theme with yarn-ball / crochet-flower decorations and smooth animations
- Home with rotating campaign banners, categories, featured & new products
- Shop with search, category filters and sorting; product pages with photo gallery, variants, discounts
- Cart → checkout (name, phone, address) → "we will contact you soon" popup with order number
- Order tracking page (YW-XXXXXX) with live status timeline updated by admin
- Campaigns with dedicated collection pages
- Admin studio (`/admin`): dashboard, products (photo upload **or** image links), orders + status,
  banners, campaigns, site settings, Telegram bot setup
- Telegram bot: instant order notifications with one-tap status buttons + commands
  (`/orders`, `/order`, `/confirm`, `/ship`, `/deliver`, `/cancel`, `/stats`, `/products`)
- Prices in BDT (৳), percentage discounts, no online payment (arranged manually)
- Fully responsive (mobile + desktop), no customer login required

## Setup
1. **Supabase**: create a project, run `supabase-setup.sql` in the SQL Editor.
2. **Env vars** (Vercel → Settings → Environment Variables):
   - `SUPABASE_URL` — project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — service role key (server-only, never exposed to browser)
   - `ADMIN_PASSWORD` — admin login password
3. Deploy to Vercel.
4. **Telegram**: create a bot with @BotFather, paste the token in Admin → Settings → Connect Bot,
   then send `/start` to the bot. Done — orders arrive in that chat.

## Local dev
```
npm install
npm run dev
```