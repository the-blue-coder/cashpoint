#!/bin/bash
# Copy nginx configs and obtain SSL certificates via certbot.
# Run once after first-deploy.sh.
#
# Strategy: install HTTP-only configs first so nginx -t passes without certs,
# then run certbot which appends the HTTPS server block + cert references,
# then overwrite with the final HTTPS configs (which include the proxy headers
# that certbot's nginx installer would otherwise strip on renewal).
set -e

DOMAIN="cashpoint.madainsight.com"
BACKEND_DOMAIN="b.cashpoint.madainsight.com"
AUTH_DOMAIN="auth.cashpoint.madainsight.com"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> Installing HTTP-only bootstrap configs..."
cat > "/etc/nginx/sites-available/$DOMAIN" <<EOF
server {
    listen 80;
    server_name $DOMAIN;
    location / {
        proxy_pass http://localhost:3006;
    }
}
EOF

cat > "/etc/nginx/sites-available/$BACKEND_DOMAIN" <<EOF
server {
    listen 80;
    server_name $BACKEND_DOMAIN;
    location / {
        proxy_pass http://localhost:8003;
    }
}
EOF

cat > "/etc/nginx/sites-available/$AUTH_DOMAIN" <<EOF
server {
    listen 80;
    server_name $AUTH_DOMAIN;
    location / {
        proxy_pass http://localhost:8084;
    }
}
EOF

ln -sf "/etc/nginx/sites-available/$DOMAIN" /etc/nginx/sites-enabled/
ln -sf "/etc/nginx/sites-available/$BACKEND_DOMAIN" /etc/nginx/sites-enabled/
ln -sf "/etc/nginx/sites-available/$AUTH_DOMAIN" /etc/nginx/sites-enabled/

nginx -t
systemctl reload nginx

echo "==> Obtaining SSL certificates (separate cert per domain)..."
certbot --nginx -d "$DOMAIN" --cert-name "$DOMAIN" --non-interactive --agree-tos --email admin@example.com --redirect
certbot --nginx -d "$BACKEND_DOMAIN" --cert-name "$BACKEND_DOMAIN" --non-interactive --agree-tos --email admin@example.com --redirect
certbot --nginx -d "$AUTH_DOMAIN" --cert-name "$AUTH_DOMAIN" --non-interactive --agree-tos --email admin@example.com --redirect

echo "==> Installing final HTTPS configs (with proxy headers)..."
cp "$SCRIPT_DIR/$DOMAIN" "/etc/nginx/sites-available/$DOMAIN"
cp "$SCRIPT_DIR/$BACKEND_DOMAIN" "/etc/nginx/sites-available/$BACKEND_DOMAIN"
cp "$SCRIPT_DIR/$AUTH_DOMAIN" "/etc/nginx/sites-available/$AUTH_DOMAIN"

nginx -t
systemctl reload nginx

echo "==> Installing certbot renewal hook to restore proxy headers..."
HOOK_PATH="/etc/letsencrypt/renewal-hooks/deploy/restore-cashpoint-proxy-headers.sh"
mkdir -p "$(dirname "$HOOK_PATH")"
cat > "$HOOK_PATH" <<'HOOK'
#!/bin/bash
# Re-apply the final HTTPS configs after certbot renewal,
# because certbot --installer=nginx rewrites location blocks
# and strips proxy_set_header directives.
set -e
SCRIPT_DIR="/home/www/cashpoint/infra/nginx"
cp "$SCRIPT_DIR/cashpoint.madainsight.com" /etc/nginx/sites-available/cashpoint.madainsight.com
cp "$SCRIPT_DIR/b.cashpoint.madainsight.com" /etc/nginx/sites-available/b.cashpoint.madainsight.com
cp "$SCRIPT_DIR/auth.cashpoint.madainsight.com" /etc/nginx/sites-available/auth.cashpoint.madainsight.com
nginx -t && systemctl reload nginx
HOOK
chmod +x "$HOOK_PATH"

echo "==> Nginx + SSL setup complete!"
