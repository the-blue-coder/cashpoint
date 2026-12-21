server {
    listen 80;
    server_name cashpoint.madainsight.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name cashpoint.madainsight.com;

    ssl_certificate /etc/letsencrypt/live/cashpoint.madainsight.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/cashpoint.madainsight.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3006;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port 443;
        proxy_cache_bypass $http_upgrade;
    }
}
