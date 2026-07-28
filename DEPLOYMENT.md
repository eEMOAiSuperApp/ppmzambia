# Deployment

Run `npm ci`, then `npm run build`. Upload the contents of `out/` to the public web root in Apache/cPanel. Preserve the included `.htaccess` file so legacy redirects, MIME types, caching and security headers apply.
