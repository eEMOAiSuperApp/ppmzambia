# Deployment

## Website

Run `npm ci`, then `npm run build`. Nginx serves the generated `out/` directory.

## Server CMS

The CMS runs as a private Node.js service on `127.0.0.1:3001`. Nginx exposes it at `/admin/`.

1. Copy `.env.cms.example` to `.env.cms`.
2. Set a strong `CMS_PASSWORD` and a random 32+ character `CMS_SESSION_SECRET`.
3. Keep `CMS_COOKIE_SECURE=true` after HTTPS is enabled. Use `false` temporarily only for an HTTP-only test deployment.
4. Install `cms/ppm-cms.service` as `/etc/systemd/system/ppm-cms.service`.
5. Install `cms/nginx-ppmzambia.conf` as `/etc/nginx/sites-available/ppmzambia`.
6. Run:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now ppm-cms
sudo nginx -t
sudo systemctl reload nginx
```

The CMS edits `src/data/products.generated.json`, `src/data/cms-content.json`, and server-managed images in `public/products/cms/`. Clicking **Publish site** runs `npm run build`; Nginx continues serving the newly generated `out/` directory.

Back up `/var/www/ppmzambia/src/data`, `/var/www/ppmzambia/public/products/cms`, and `/var/www/ppmzambia/cms/backups`.
