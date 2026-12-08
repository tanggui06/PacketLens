# PacketLens 部署说明（阿里云 ECS + Nginx）

> 日期：2026-12-08  
> 目标：将 `dist/` 作为静态站点部署到阿里云服务器，支持 SPA 深链接、PWA 离线与 HTTPS。

## 1. 前置条件

| 项目 | 要求 |
|---|---|
| 服务器 | 阿里云 ECS，已安装 Nginx（`nginx -v` 可查） |
| 域名 | 已解析到服务器公网 IP |
| HTTPS | 已申请证书（阿里云免费 DV 或其它 CA），PWA/Service Worker 必须 HTTPS |
| 备案 | 中国大陆地域的域名需完成 ICP 备案后才能通过 80/443 访问 |
| 构建环境 | 本地 Node.js ≥ 22.12；也可在服务器构建，但本说明以本地构建、上传 `dist/` 为准 |

若只能通过 `http://IP` 访问，应用本身可运行，但 Service Worker 不会注册，离线能力不可用。

## 2. 构建与上传

```bash
npm ci
npm run build        # 输出 dist/，含 sw.js、manifest.webmanifest、assets/
```

上传到服务器（任选其一）：

```bash
# 方式一：scp（本地执行）
scp -r dist/* root@<服务器IP>:/var/www/packetlens/

# 方式二：先打包再上传
tar -czf packetlens-dist.tar.gz -C dist .
scp packetlens-dist.tar.gz root@<服务器IP>:/tmp/
# 服务器执行：
mkdir -p /var/www/packetlens
tar -xzf /tmp/packetlens-dist.tar.gz -C /var/www/packetlens
```

权限：

```bash
chown -R www-data:www-data /var/www/packetlens   # Debian/Ubuntu
# CentOS/Alibaba Cloud Linux 使用 nginx:nginx
```

> 当前 Vite `base` 为 `/`，只支持部署在域名根路径。若要部署到 `/packetlens/` 子路径，需要同时修改 `vite.config.ts` 的 `base` 与 React Router 的 `basename`，属于代码变更，需另行确认。

## 3. Nginx 配置

创建 `/etc/nginx/conf.d/packetlens.conf`：

```nginx
server {
    listen 80;
    server_name example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on;
    server_name example.com;

    root /var/www/packetlens;
    index index.html;

    ssl_certificate     /etc/nginx/ssl/example.com.pem;
    ssl_certificate_key /etc/nginx/ssl/example.com.key;

    gzip on;
    gzip_min_length 1024;
    gzip_types text/css application/javascript application/json application/manifest+json image/svg+xml;

    # 让 .webmanifest 返回正确 MIME
    types {
        application/manifest+json webmanifest;
    }

    # SPA 深链接回退；已存在的静态文件优先
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 入口与 Service Worker 不缓存，保证发版后能拿到新版本
    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location = /sw.js {
        add_header Cache-Control "no-cache";
    }

    location = /manifest.webmanifest {
        add_header Cache-Control "no-cache";
        default_type application/manifest+json;
    }

    # 构建产物带内容哈希，可长期缓存
    location /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }

    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy strict-origin-when-cross-origin always;
}
```

应用配置：

```bash
nginx -t
systemctl reload nginx
```

## 4. 上线验收

1. `https://example.com/` 正常打开，浏览器地址栏为安全连接。
2. 六个协议均可播放、切换步骤、打开检查器。
3. 直接访问并刷新 `/protocol/dns/step/3?view=sequence`，页面不 404。
4. 首次加载后断网刷新，应用仍可打开；断网访问六个协议路径标题正常。
5. 开发者工具 Application → Service Workers 显示已激活，Manifest 无报错。
6. 移动端浏览器可“添加到主屏幕”，独立窗口启动。
7. 发版后刷新一次即可获取新版本；若仍为旧版本，检查 `sw.js` 是否被缓存。

## 5. 更新流程

```bash
npm ci
npm run build
scp -r dist/* root@<服务器IP>:/var/www/packetlens/
```

Nginx 无需重启；`sw.js` 为 `no-cache`，Workbox `autoUpdate` 会在下次访问时更新缓存。

## 6. 已知限制

- 离线能力依赖 HTTPS 与首次在线访问完成预缓存。
- 部署在子路径需要改代码，当前不支持。
- 服务器为大陆地域时，域名需完成备案。
- `dist/` 不应提交到 Git；部署产物由构建生成。
