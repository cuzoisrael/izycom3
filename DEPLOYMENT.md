# IZYCOM Learn Hub — cPanel Deployment Guide

## Prerequisites
- Node.js 18+ installed locally (for building)
- cPanel hosting with Apache and PHP (standard shared hosting works)
- FTP/File Manager access to your cPanel account

---

## Step 1: Build the Production Bundle

```bash
# Clone the repo and install dependencies
git clone <YOUR_REPO_URL>
cd <PROJECT_FOLDER>
npm install

# Build for production
npm run build
```

This creates a `dist/` folder with all static files.

---

## Step 2: Upload to cPanel

### Option A: File Manager
1. Log in to cPanel → **File Manager**
2. Navigate to `public_html/` (or your subdomain folder)
3. **Delete** existing files (backup first if needed)
4. Upload the entire contents of the `dist/` folder
5. The `.htaccess` file is already included in `dist/` for SPA routing

### Option B: FTP (FileZilla, etc.)
1. Connect to your server via FTP
2. Navigate to `public_html/`
3. Upload all files from `dist/`

---

## Step 3: Verify .htaccess

The `.htaccess` file is included in `public/` and will be copied to `dist/` during build. It handles:
- **SPA routing** — All routes redirect to `index.html`
- **Security headers** — X-Frame-Options, X-XSS-Protection, etc.
- **Gzip compression** — Reduces file sizes
- **Asset caching** — 1-year cache for CSS, JS, images, fonts

If Apache's `mod_rewrite` is not enabled, ask your hosting provider to enable it.

---

## Step 4: Environment Variables

The app uses these environment variables (already baked into the build):
- `VITE_SUPABASE_URL` — Backend API URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Public API key (safe to include in frontend)
- `VITE_SUPABASE_PROJECT_ID` — Project identifier

**These are public/publishable keys** and are safe in the built JavaScript bundle. Private keys (like `SUPABASE_SERVICE_ROLE_KEY`) are only used in backend functions and never exposed to the client.

---

## Step 5: SSL/HTTPS

1. In cPanel → **SSL/TLS** or **Let's Encrypt**
2. Install a free SSL certificate for your domain
3. Enable **Force HTTPS** redirect

---

## Step 6: Custom Domain (Optional)

1. In cPanel → **Domains** or **Addon Domains**
2. Point your domain's DNS A record to your server IP
3. Add both `yourdomain.com` and `www.yourdomain.com`

---

## Folder Structure on Server

```
public_html/
├── .htaccess          ← SPA routing + security headers
├── index.html         ← Main entry point
├── assets/
│   ├── index-*.js     ← Bundled JavaScript
│   ├── index-*.css    ← Bundled CSS
│   └── *.jpg/png      ← Images
├── robots.txt
└── placeholder.svg
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| 404 on page refresh | Ensure `.htaccess` is uploaded and `mod_rewrite` is enabled |
| Blank page | Check browser console for errors; verify `index.html` exists |
| API errors | Verify the backend URL is accessible from your domain |
| Mixed content warnings | Ensure SSL is installed and HTTPS is enforced |
| Slow loading | Verify Gzip is enabled via `.htaccess` |

---

## Backend (Edge Functions)

The backend functions (GRC AI, VAPT AI, email notifications) run on Lovable Cloud and are **not deployed to cPanel**. They are serverless functions that the frontend calls via API. No additional backend setup is needed on your cPanel server.

---

## Updating the App

1. Pull latest changes: `git pull`
2. Rebuild: `npm run build`
3. Upload new `dist/` contents to `public_html/`
4. Clear browser cache if needed

---

## Security Checklist

- [x] `.htaccess` security headers configured
- [x] HTTPS/SSL enabled
- [x] No private API keys in frontend code
- [x] Row-Level Security on all database tables
- [x] Password strength enforcement
- [x] Rate limiting on authentication
- [x] Course materials behind enrollment check
