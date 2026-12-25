# KP Services — Complete Business Website & Full Admin Panel

Production-ready Next.js 15 App Router website built for **KP Services** (Shop No. 27, Dhanya Sativali Nagari Bldg., Sativali Naka, Vasai (E) 401208 · `+91 8421118455`).

## Features Included

- **Public Pages**:
  - `/` — Home page with announcement bar, header & services dropdown, compact glowing hero banner, category icon strip, featured services grid, honest highlights strip, quick contact bar, footer, and compact mobile sticky bar.
  - `/services` — Dedicated **All Services** page with live search, category filter buttons, sorting (default, featured, A–Z, recently added), pagination (Load More), Learn More, Enquiry Now, and WhatsApp buttons.
  - `/services/[slug]` — Individual service detail pages with image gallery switcher, description, benefits, available info, Enquiry/WhatsApp/Call CTAs, and related services.
  - `/about` — Company overview, mission, vision, Why Choose Us, official business card & portfolio visuals.
  - `/gallery` — Responsive category-filtered photo gallery with lightbox preview.
  - `/offers` — Shows only active, published, non-expired offers.
  - `/contact` — Validated enquiry form (saved to persistent server DB with IST timestamp and anti-spam protection), phone, WhatsApp, address, and Google Maps embed.
- **Full 21-Section Protected Admin Panel (`/admin`)**:
  - Dashboard KPIs & Recent Enquiries
  - Website, Header, Logo, Home Page, Hero Banner, About Us, Contact Details, Social Media Links, Google Maps, Theme & Colours, Animations, Navigation & Tabs (ON/OFF toggles), Footer Settings (including **Show Admin Panel Link: ON/OFF**, default **ON**), and Admin Account Settings
  - Service Categories CRUD, Manage All Services CRUD (with Duplicate, Publish/Draft, Featured), Central Image Media Library, Gallery CRUD, Offers CRUD, Enquiries Management (search, filter, status update, delete, **Export CSV**).

## Environment Variables

Copy `.env.example` and configure as needed:

| Variable | Required | Description |
| --- | --- | --- |
| `APP_URL` | Optional | Public URL for SEO sitemap, OpenGraph & canonical links |
| `DATA_DIR` | Recommended on Railway | Directory for `kp-services-db.json` (mount a persistent Railway volume, e.g. `/data`) |
| `UPLOAD_DIR` | Recommended on Railway | Directory for uploaded images (e.g. `/data/uploads`) |
| `ADMIN_USERNAME` | Optional | Admin login username (defaults to `admin` if `ADMIN_PASSWORD` is set) |
| `ADMIN_PASSWORD` | Recommended for prod | Server-side Admin password (overrides first-run claim screen) |
| `SESSION_SECRET` | Recommended for prod | Random secret for HMAC-SHA256 session tokens (`openssl rand -hex 32`) |

## Admin Panel First-Time Setup

1. Open `/admin`.
2. If `ADMIN_PASSWORD` is **not** configured in the server environment, the first-run **Set Up Admin Account** screen appears. Choose your username and a strong password (minimum 8 characters).
3. Once created, the setup route locks permanently and passwords are stored securely using `scrypt` hashing with a random salt.
4. For Railway production deployments, set `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `SESSION_SECRET` as environment variables.

## Railway Deployment

1. Push this project to your GitHub repository and create a new Railway service from it.
2. Add a **Persistent Volume** mounted at `/data`.
3. Set environment variables:
   - `DATA_DIR=/data`
   - `UPLOAD_DIR=/data/uploads`
   - `APP_URL=https://your-domain.up.railway.app`
   - `ADMIN_USERNAME=admin`
   - `ADMIN_PASSWORD=<your-strong-password>`
   - `SESSION_SECRET=<random-64-char-hex>`
4. Build command: `npm run build` · Start command: `npm start`.
5. All services, categories, settings, enquiries, theme colors, navigation toggles, and uploaded images persist across restarts and redeployments on the Railway volume.

## Editing Guide

- **Add / edit services**: Admin Panel → **Manage All Services** → Add New Service / Edit → toggle Published ON → Save & Publish Service.
- **Upload images**: Use **Upload Image** directly inside Banner, Logo, Category, Service, Gallery, or Offers forms, or upload centrally inside **Service Images**.
- **Enable / disable menu tabs**: Admin Panel → **Navigation & Tabs** → toggle ON/OFF → Save & Publish Live. Disabled tabs are hidden from desktop/mobile menus and blocked politely without deleting saved data.
- **Show / hide Footer Admin Link**: Admin Panel → **Footer Settings** → toggle **Show Admin Panel Link in Footer** (defaults to ON). The `/admin` login route stays accessible directly even when hidden.
- **Publish changes**: Click **Save & Publish Live** in any section. Public routes render dynamically (`force-dynamic`) with `no-store` API reads, so updates appear immediately on refresh from any device.

## Note on Storage

This app uses a self-hosted atomic JSON file store (`lib/db.ts`) and validated local upload storage served safely through `/api/uploads/[filename]` (no external cloud database required). It can be scaled cleanly to any external database/S3 bucket if needed in the future.
